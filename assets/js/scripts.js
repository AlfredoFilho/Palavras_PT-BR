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

        // Fetch the database file
        const dataPromise = fetch("./Palavras_PT-BR.db").then((res) => res.arrayBuffer());

        // Wait for both promises to resolve
        const [SQL, buf] = await Promise.all([sqlPromise, dataPromise]);

        // Create a new database instance with the fetched data
        db = new SQL.Database(new Uint8Array(buf));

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
        button.disabled = false

    } catch (error) {
        // Handle any errors that occur during initialization
        console.error("Error initializing the database:", error);
        showErrorModal("Error loading the database: " + error.message);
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
