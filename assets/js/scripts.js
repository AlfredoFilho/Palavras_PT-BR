var button = undefined

// Wait for the DOM to be fully loaded before executing this code
document.addEventListener("DOMContentLoaded", function () {

    button = document.getElementById("buttonExecute");

    // Check if the browser supports WebAssembly
    if (typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function') {
        console.log("The browser supports WebAssembly.");
        start();
    } else {
        console.log("Your browser does NOT support WebAssembly.");
        showErrorModal("Your browser does NOT support WebAssembly.")
    }

    const input = document.getElementById("inputQuery");

    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);

    // Listen for keydown events in the input element
    input.addEventListener("keydown", function (event) {
        // If the Enter key (key code 13) is pressed, trigger a click on the execute button
        if (event.key === "Enter" && !button.disabled) {
            button.click();
        }
    });
});


document.addEventListener("DOMContentLoaded", function () {

    const copyButtonLabel = "Copy";
    let blocks = document.querySelectorAll("pre");

    blocks.forEach((block) => {
        // only add button if browser supports Clipboard API
        if (navigator.clipboard) {
            let button = document.createElement("button");
            button.id = "bntCopy"

            button.innerText = copyButtonLabel;
            block.appendChild(button);

            button.addEventListener("click", async () => {
                await copyCode(block, button);
            });
        }
    });

});

async function copyCode(block, button) {
    let code = block.querySelector("code");
    let text = code.innerText;

    await navigator.clipboard.writeText(text);
    button.innerText = "Code Copied";

    setTimeout(() => {
        const copyButtonLabel = "Copy";
        button.innerText = copyButtonLabel;
    }, 700);
}

let db = undefined;

async function start() {
    try {
        // Initialize SQL.js with the WebAssembly file
        const sqlPromise = initSqlJs({
            locateFile: (file) => `./assets/js/sql-wasm.wasm`,
        });

        // Fetch the database file, showing download progress
        const dataPromise = fetchWithProgress("./Palavras_PT-BR.db", updateDownloadProgress);

        // Wait for both promises to resolve
        const [SQL, bytes] = await Promise.all([sqlPromise, dataPromise]);

        setDownloadStatus(isPortuguese() ? "Abrindo o banco de dados..." : "Opening the database...");
        // Let the browser paint the status before the (blocking) database open
        await new Promise((resolve) => setTimeout(resolve, 50));

        // Create a new database instance with the fetched data
        db = new SQL.Database(bytes);

        // Get the total number of rows in the "words" table
        var totalRows = undefined
        const stmtSelectCount = db.prepare("SELECT COUNT(*) AS totalRows FROM words;");
        try {
            while (stmtSelectCount.step()) {
                const result = stmtSelectCount.getAsObject();
                totalRows = result.totalRows;
            }
        } finally {
            stmtSelectCount.free();
        }

        // Display the total number of rows in the HTML element with id "totalRows"
        document.getElementById("totalRows").textContent = `- ${totalRows.toLocaleString()} rows`;
        document.getElementById("downloadProgress").style.display = "none";
        button.disabled = false

    } catch (error) {
        // Handle any errors that occur during initialization
        console.error("Error initializing the database:", error);
        setDownloadStatus(isPortuguese() ? "Erro ao carregar o banco de dados." : "Error loading the database.");
        showErrorModal("Error loading the database: " + error.message);
    }
}

function isPortuguese() {
    return (navigator.language || "").toLowerCase().startsWith("pt");
}

// Total size of an SQLite file, read from its 100-byte header (page size * page count).
// GitHub Pages serves the file gzipped, so Content-Length is the compressed size and
// does not match the bytes the stream delivers; the header gives the real total.
function sqliteSizeFromHeader(bytes) {
    if (bytes.length < 100) return null;
    const magic = new TextDecoder().decode(bytes.subarray(0, 15));
    if (magic !== "SQLite format 3") return null;
    const view = new DataView(bytes.buffer, bytes.byteOffset, 100);
    let pageSize = view.getUint16(16);
    if (pageSize === 1) pageSize = 65536;
    const pageCount = view.getUint32(28);
    return pageSize * pageCount || null;
}

async function fetchWithProgress(url, onProgress) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} while downloading ${url}`);
    }

    // Without streaming support, fall back to a plain download
    if (!response.body || !response.body.getReader) {
        return new Uint8Array(await response.arrayBuffer());
    }

    // Content-Length is only usable when the response is not compressed
    const length = Number(response.headers.get("Content-Length"));
    let total = !response.headers.get("Content-Encoding") && length > 0 ? length : null;

    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;

        if (total === null && chunks.length === 1) {
            total = sqliteSizeFromHeader(value);
        }
        onProgress(received, total);
    }

    // Join the chunks into a single array
    const bytes = new Uint8Array(received);
    let offset = 0;
    for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.length;
    }
    return bytes;
}

function formatMB(bytes) {
    return (bytes / 1024 / 1024).toLocaleString(navigator.language, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    });
}

function setDownloadStatus(text) {
    document.getElementById("downloadStatus").textContent = text;
}

function updateDownloadProgress(received, total) {
    const bar = document.getElementById("downloadBar");
    const label = isPortuguese() ? "Baixando o banco de dados" : "Downloading the database";

    if (total) {
        const percent = Math.min(100, Math.round((received / total) * 100));
        bar.max = total;
        bar.value = Math.min(received, total);
        setDownloadStatus(`${label}: ${formatMB(received)} / ${formatMB(total)} MB (${percent}%)`);
    } else {
        // Unknown total: indeterminate bar, show only what has arrived
        bar.removeAttribute("value");
        setDownloadStatus(`${label}: ${formatMB(received)} MB`);
    }
}

function showLoader() {
    document.getElementById("loader").style.display = "block";
}

function hideLoader() {
    document.getElementById("loader").style.display = "none";
}

function executeWithLoader() {
    showLoader();

    setTimeout(function () {
        const inputQuery = document.getElementById("inputQuery").value;
        executeQuery(inputQuery);

        hideLoader();
    }, 100);
}

const QUERY_LIMIT = 100000;
const HIGHLIGHT_MAX_ROWS = 10000;

// Remove string literals and comments so keyword checks only look at SQL code
function stripLiteralsAndComments(query) {
    return query
        .replace(/'(?:[^']|'')*'/g, "''")
        .replace(/"(?:[^"]|"")*"/g, '""')
        .replace(/`[^`]*`/g, "``")
        .replace(/\[[^\]]*\]/g, "[]")
        .replace(/--[^\n]*/g, " ")
        .replace(/\/\*[\s\S]*?(\*\/|$)/g, " ");
}

function findDangerousKeyword(query) {
    const dangerousKeywords = ["DROP", "DELETE", "UPDATE", "ALTER", "TRUNCATE", "INSERT",
        "REPLACE", "CREATE", "ATTACH", "DETACH", "VACUUM", "REINDEX"];
    const code = stripLiteralsAndComments(query);

    for (const keyword of dangerousKeywords) {
        // Whole words only, so e.g. LIKE 'drop%' or a column named "updated" is allowed
        if (new RegExp(String.raw`\b${keyword}\b`, "i").test(code)) {
            return keyword;
        }
    }

    return null;
}

function addLimit(query) {
    if (/\bLIMIT\b/i.test(stripLiteralsAndComments(query))) {
        return query;
    }
    // Drop a trailing semicolon; the newline keeps LIMIT out of a trailing "--" comment
    return query.trim().replace(/;\s*$/, "") + `\nLIMIT ${QUERY_LIMIT}`;
}

function executeQuery(inputQuery) {
    // Check if the input query is empty
    if (inputQuery.trim() === "") {
        showErrorModal("Empty query!");
        return;
    }

    // If a dangerous keyword is found, show an error message
    const dangerousKeyword = findDangerousKeyword(inputQuery);
    if (dangerousKeyword !== null) {
        showErrorModal(`Query contains dangerous keyword: ${dangerousKeyword}`);
        return;
    }

    let stmt = null;
    try {
        stmt = db.prepare(addLimit(inputQuery));

        const data = [];
        while (stmt.step()) {
            data.push(stmt.getAsObject());
        }

        // textContent: results are shown as text, never parsed as HTML
        const bodyContent = document.getElementById("content");
        bodyContent.textContent = JSON.stringify(data, null, 2);
        bodyContent.className = "language-json";
        delete bodyContent.dataset.highlighted;

        // Highlighting very large results freezes the page, so only small ones are colored
        if (data.length <= HIGHLIGHT_MAX_ROWS) {
            hljs.highlightElement(bodyContent);
        }

        document.getElementById("resultCount").textContent = `(${data.length.toLocaleString()} rows)`;
        document.getElementById("preContent").style.display = "block";
    } catch (error) {
        // Handle any errors that occur during query execution
        console.error("Query error:", error);
        showErrorModal("Query error: " + error.message);
    } finally {
        if (stmt) {
            stmt.free();
        }
    }
}


function showErrorModal(message) {
    const errorModal = document.getElementById("errorModal");
    const errorMessage = document.getElementById("errorMessage");

    errorMessage.textContent = message;
    errorModal.style.display = "block";
}

function closeErrorModal() {
    const errorModal = document.getElementById("errorModal");
    errorModal.style.display = "none";
}
