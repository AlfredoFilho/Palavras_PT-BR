var button = undefined
let db = undefined;

// ---------------------------------------------------------------------------
// Texts (Portuguese for pt-* browsers, English otherwise)
// ---------------------------------------------------------------------------

const TEXTS = {
    pt: {
        title: "Palavras do português brasileiro",
        simpleSearchTitle: "Busca simples",
        modeStarts: "Começa com",
        modeEnds: "Termina com",
        modeContains: "Contém",
        modeExact: "Igual a",
        searchTextPlaceholder: "ex.: casa",
        lettersLabel: "Número de letras (opcional)",
        lettersSuffix: "letras",
        searchModeLabel: "Tipo de busca",
        searchTextLabel: "Texto da busca",
        simpleSearchHint: "Preencha o texto, o número de letras ou os dois.",
        searchButton: "Buscar",
        checkTitle: "Essa palavra existe?",
        checkPlaceholder: "digite uma palavra",
        checkButton: "Verificar",
        enterQuery: "Consulta SQL",
        words: "palavras",
        loadingWords: "carregando...",
        themeToDark: "Mudar para o tema escuro",
        themeToLight: "Mudar para o tema claro",
        execute: "Executar",
        examplesLabel: "Exemplos:",
        randomButton: "Palavra aleatória",
        limitNote: "Como o banco de dados é muito grande, as consultas no site têm LIMIT de 100000. Para fazer a consulta completa, use os",
        limitNoteLink: "scripts do repositório",
        resultTitle: "Resultado",
        shareButton: "Copiar link",
        copyButton: "Copiar",
        copied: "Copiado!",
        statsTitle: "Estatísticas",
        statsByLength: "Palavras por número de letras",
        statsByLetter: "Palavras por letra inicial",
        statsHint: "Clique numa barra para listar essas palavras.",
        statsLoading: "Calculando...",
        statsSummary: (total, avg, longest) =>
            `${total} palavras · média de ${avg} letras · a mais longa tem ${longest.length} letras: “${longest.word}”`,
        lettersTooltip: (n, count, pct) => `${n} letras: ${count} palavras (${pct})`,
        letterTooltip: (l, count, pct) => `Começam com “${l}”: ${count} palavras (${pct})`,
        rows: "linhas",
        downloading: "Baixando o banco de dados",
        opening: "Abrindo o banco de dados...",
        loadError: "Erro ao carregar o banco de dados.",
        emptySearch: "Digite um texto ou um número de letras.",
        emptyQuery: "Consulta vazia!",
        emptyWord: "Digite uma palavra.",
        wordExists: (w) => `✅ “${w}” está na lista.`,
        wordMissing: (w) => `❌ “${w}” não está na lista.`,
        dangerous: (k) => `A consulta contém um comando não permitido: ${k}`,
        queryError: "Erro na consulta: ",
        examples: [
            ["Terminam em “ção”", "SELECT * FROM words WHERE word LIKE '%ção'"],
            ["5 letras começando com “a”", "SELECT * FROM words WHERE word LIKE 'a%' AND length(word) = 5"],
            ["As 20 mais longas", "SELECT word, length(word) AS letters FROM words ORDER BY letters DESC LIMIT 20"],
            ["Quantas têm hífen", "SELECT COUNT(*) AS total FROM words WHERE word LIKE '%-%'"],
            ["Com “lh” e “nh”", "SELECT * FROM words WHERE word LIKE '%lh%' AND word LIKE '%nh%'"],
        ],
    },
    en: {
        title: "Brazilian Portuguese words",
        simpleSearchTitle: "Simple search",
        modeStarts: "Starts with",
        modeEnds: "Ends with",
        modeContains: "Contains",
        modeExact: "Exactly",
        searchTextPlaceholder: "e.g. casa",
        lettersLabel: "Number of letters (optional)",
        lettersSuffix: "letters",
        searchModeLabel: "Search type",
        searchTextLabel: "Search text",
        simpleSearchHint: "Fill in the text, the number of letters, or both.",
        searchButton: "Search",
        checkTitle: "Does this word exist?",
        checkPlaceholder: "type a word",
        checkButton: "Check",
        enterQuery: "SQL query",
        words: "words",
        loadingWords: "loading...",
        themeToDark: "Switch to dark theme",
        themeToLight: "Switch to light theme",
        execute: "Execute",
        examplesLabel: "Examples:",
        randomButton: "Random word",
        limitNote: "Because the database is very large, queries on the website have a LIMIT of 100000, to perform the complete query, use the",
        limitNoteLink: "scripts in the repository",
        resultTitle: "Result query",
        shareButton: "Copy link",
        copyButton: "Copy",
        copied: "Copied!",
        statsTitle: "Statistics",
        statsByLength: "Words by number of letters",
        statsByLetter: "Words by first letter",
        statsHint: "Click a bar to list those words.",
        statsLoading: "Calculating...",
        statsSummary: (total, avg, longest) =>
            `${total} words · ${avg} letters on average · the longest has ${longest.length} letters: “${longest.word}”`,
        lettersTooltip: (n, count, pct) => `${n} letters: ${count} words (${pct})`,
        letterTooltip: (l, count, pct) => `Starting with “${l}”: ${count} words (${pct})`,
        rows: "rows",
        downloading: "Downloading the database",
        opening: "Opening the database...",
        loadError: "Error loading the database.",
        emptySearch: "Type some text or a number of letters.",
        emptyQuery: "Empty query!",
        emptyWord: "Type a word.",
        wordExists: (w) => `✅ “${w}” is in the list.`,
        wordMissing: (w) => `❌ “${w}” is not in the list.`,
        dangerous: (k) => `Query contains dangerous keyword: ${k}`,
        queryError: "Query error: ",
        examples: [
            ["Ending in “ção”", "SELECT * FROM words WHERE word LIKE '%ção'"],
            ["5 letters starting with “a”", "SELECT * FROM words WHERE word LIKE 'a%' AND length(word) = 5"],
            ["The 20 longest", "SELECT word, length(word) AS letters FROM words ORDER BY letters DESC LIMIT 20"],
            ["How many have a hyphen", "SELECT COUNT(*) AS total FROM words WHERE word LIKE '%-%'"],
            ["With “lh” and “nh”", "SELECT * FROM words WHERE word LIKE '%lh%' AND word LIKE '%nh%'"],
        ],
    },
};

function isPortuguese() {
    return (navigator.language || "").toLowerCase().startsWith("pt");
}

const T = isPortuguese() ? TEXTS.pt : TEXTS.en;

function applyTexts() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
        el.textContent = T[el.dataset.i18n];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
        el.placeholder = T[el.dataset.i18nPlaceholder];
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
        el.setAttribute("aria-label", T[el.dataset.i18nAria]);
        if (el.tagName === "INPUT") el.title = T[el.dataset.i18nAria];
    });
}

function formatNumber(n) {
    return n.toLocaleString(navigator.language);
}

// ---------------------------------------------------------------------------
// Page setup
// ---------------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", function () {

    applyTexts();
    button = document.getElementById("buttonExecute");

    // A query shared by link (?q=...) replaces the default one
    const sharedQuery = new URLSearchParams(location.search).get("q");
    const input = document.getElementById("inputQuery");
    if (sharedQuery) {
        input.value = sharedQuery;
    }

    // Check if the browser supports WebAssembly
    if (typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function') {
        console.log("The browser supports WebAssembly.");
        start().then(() => {
            if (sharedQuery && db) {
                executeWithLoader();
            }
        });
    } else {
        console.log("Your browser does NOT support WebAssembly.");
        showErrorModal("Your browser does NOT support WebAssembly.")
    }

    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);

    // Enter runs the query
    input.addEventListener("keydown", function (event) {
        if (event.key === "Enter" && !button.disabled) {
            button.click();
        }
    });

    setupExamples();
    setupThemeToggle();
    document.getElementById("totalRows").textContent = T.loadingWords;
    document.getElementById("simpleSearch").addEventListener("submit", onSimpleSearch);
    document.getElementById("wordCheck").addEventListener("submit", onWordCheck);
    document.getElementById("buttonRandom").addEventListener("click", randomWord);
    document.getElementById("stats").addEventListener("toggle", onStatsToggle);

    // Result toolbar
    document.getElementById("bntCopy").addEventListener("click", (e) =>
        copyText(document.getElementById("content").textContent, e.currentTarget));
    document.getElementById("btnShare").addEventListener("click", (e) =>
        copyText(location.href, e.currentTarget));
    document.getElementById("btnCsv").addEventListener("click", () => exportResult("csv"));
    document.getElementById("btnTxt").addEventListener("click", () => exportResult("txt"));
    if (!navigator.clipboard) {
        document.getElementById("bntCopy").style.display = "none";
        document.getElementById("btnShare").style.display = "none";
    }
});

async function copyText(text, btn) {
    await navigator.clipboard.writeText(text);
    const label = btn.textContent;
    btn.textContent = T.copied;
    setTimeout(() => { btn.textContent = label; }, 900);
}

// ---------------------------------------------------------------------------
// Database download and startup
// ---------------------------------------------------------------------------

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

        setDownloadStatus(T.opening);
        // Let the browser paint the status before the (blocking) database open
        await new Promise((resolve) => setTimeout(resolve, 50));

        // Create a new database instance with the fetched data
        db = new SQL.Database(bytes);

        // Display the total number of rows in the "words" table
        const totalRows = queryRows("SELECT COUNT(*) AS totalRows FROM words;")[0].totalRows;
        document.getElementById("totalRows").textContent = `${formatNumber(totalRows)} ${T.words}`;
        document.getElementById("downloadProgress").style.display = "none";

        button.disabled = false;
        document.querySelectorAll(".needsDb").forEach((el) => { el.disabled = false; });

        // Statistics may have been opened while the database was loading
        if (document.getElementById("stats").open) {
            onStatsToggle();
        }

    } catch (error) {
        // Handle any errors that occur during initialization
        console.error("Error initializing the database:", error);
        setDownloadStatus(T.loadError);
        showErrorModal(T.loadError + " " + error.message);
    }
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

    if (total) {
        const percent = Math.min(100, Math.round((received / total) * 100));
        bar.max = total;
        bar.value = Math.min(received, total);
        setDownloadStatus(`${T.downloading}: ${formatMB(received)} / ${formatMB(total)} MB (${percent}%)`);
    } else {
        // Unknown total: indeterminate bar, show only what has arrived
        bar.removeAttribute("value");
        setDownloadStatus(`${T.downloading}: ${formatMB(received)} MB`);
    }
}

// Run a trusted query (built by this script) and return its rows as objects
function queryRows(sql, params) {
    const stmt = db.prepare(sql);
    try {
        if (params) stmt.bind(params);
        const rows = [];
        while (stmt.step()) {
            rows.push(stmt.getAsObject());
        }
        return rows;
    } finally {
        stmt.free();
    }
}

// ---------------------------------------------------------------------------
// SQL query box
// ---------------------------------------------------------------------------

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
        if (executeQuery(inputQuery)) {
            updateUrl(inputQuery);
        }

        hideLoader();
    }, 100);
}

// Put a query in the box and run it (used by the simple search, examples, etc.)
function runQuery(sql) {
    document.getElementById("inputQuery").value = sql;
    executeWithLoader();
}

// Keep the current query in the address bar so the page can be shared
function updateUrl(query) {
    const url = new URL(location.href);
    url.searchParams.set("q", query);
    history.replaceState(null, "", url);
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

// Last result shown, used by the CSV/TXT export
let lastResult = { columns: [], rows: [] };

// Returns true when the query ran successfully
function executeQuery(inputQuery) {
    // Check if the input query is empty
    if (inputQuery.trim() === "") {
        showErrorModal(T.emptyQuery);
        return false;
    }

    // If a dangerous keyword is found, show an error message
    const dangerousKeyword = findDangerousKeyword(inputQuery);
    if (dangerousKeyword !== null) {
        showErrorModal(T.dangerous(dangerousKeyword));
        return false;
    }

    let stmt = null;
    try {
        stmt = db.prepare(addLimit(inputQuery));

        const data = [];
        while (stmt.step()) {
            data.push(stmt.getAsObject());
        }
        lastResult = { columns: stmt.getColumnNames(), rows: data };

        // textContent: results are shown as text, never parsed as HTML
        const bodyContent = document.getElementById("content");
        bodyContent.textContent = JSON.stringify(data, null, 2);
        bodyContent.className = "language-json";
        delete bodyContent.dataset.highlighted;

        // Highlighting very large results freezes the page, so only small ones are colored
        if (data.length <= HIGHLIGHT_MAX_ROWS) {
            hljs.highlightElement(bodyContent);
        }

        document.getElementById("resultCount").textContent = `(${formatNumber(data.length)} ${T.rows})`;
        document.getElementById("preContent").style.display = "block";
        return true;
    } catch (error) {
        // Handle any errors that occur during query execution
        console.error("Query error:", error);
        showErrorModal(T.queryError + error.message);
        return false;
    } finally {
        if (stmt) {
            stmt.free();
        }
    }
}

// ---------------------------------------------------------------------------
// Simple search, word checker, examples and random word
// ---------------------------------------------------------------------------

// Quote a value as an SQL string literal
function sqlString(value) {
    return "'" + value.replace(/'/g, "''") + "'";
}

// Escape LIKE wildcards so the text is matched literally (used with ESCAPE '\')
function likeEscape(value) {
    return value.replace(/[\\%_]/g, (c) => "\\" + c);
}

function normalizeWord(value) {
    return value.trim().toLocaleLowerCase("pt-BR");
}

// Builds the SQL for the simple search; it is shown in the query box so people can learn from it
function buildSimpleSearchQuery(mode, text, length) {
    const conditions = [];

    if (text) {
        if (mode === "exact") {
            conditions.push(`word = ${sqlString(text)}`);
        } else {
            const escaped = likeEscape(text);
            const pattern = { starts: `${escaped}%`, ends: `%${escaped}`, contains: `%${escaped}%` }[mode];
            const escapeClause = escaped !== text ? " ESCAPE '\\'" : "";
            conditions.push(`word LIKE ${sqlString(pattern)}${escapeClause}`);
        }
    }

    if (length) {
        conditions.push(`length(word) = ${length}`);
    }

    return `SELECT * FROM words WHERE ${conditions.join(" AND ")}`;
}

function onSimpleSearch(event) {
    event.preventDefault();
    const mode = document.querySelector("input[name=searchMode]:checked").value;
    const text = normalizeWord(document.getElementById("searchText").value);
    const length = parseInt(document.getElementById("searchLength").value, 10);

    if (!text && !(length > 0)) {
        showErrorModal(T.emptySearch);
        return;
    }

    runQuery(buildSimpleSearchQuery(mode, text, length > 0 ? length : null));
}

function onWordCheck(event) {
    event.preventDefault();
    const word = normalizeWord(document.getElementById("checkInput").value);
    const result = document.getElementById("checkResult");

    if (!word) {
        result.textContent = T.emptyWord;
        result.className = "";
        return;
    }

    const exists = queryRows("SELECT 1 FROM words WHERE word = ? LIMIT 1", [word]).length > 0;
    result.textContent = exists ? T.wordExists(word) : T.wordMissing(word);
    result.className = exists ? "found" : "notFound";
}

function setupExamples() {
    const container = document.getElementById("examples");
    const randomButton = document.getElementById("buttonRandom");
    for (const [label, sql] of T.examples) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip needsDb";
        btn.disabled = true;
        btn.textContent = label;
        btn.title = sql;
        btn.addEventListener("click", () => runQuery(sql));
        container.insertBefore(btn, randomButton);
    }
}

// ---------------------------------------------------------------------------
// Light / dark theme (the initial theme is set by a script in <head>)
// ---------------------------------------------------------------------------

function currentTheme() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function updateThemeButton() {
    const btn = document.getElementById("themeToggle");
    const label = currentTheme() === "dark" ? T.themeToLight : T.themeToDark;
    btn.setAttribute("aria-label", label);
    btn.title = label;
}

function setupThemeToggle() {
    updateThemeButton();

    document.getElementById("themeToggle").addEventListener("click", () => {
        const next = currentTheme() === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem("theme", next); } catch (e) { }
        updateThemeButton();
    });

    // Follow the system setting while the user has not picked a theme
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", (event) => {
        let saved = null;
        try { saved = localStorage.getItem("theme"); } catch (e) { }
        if (!saved) {
            document.documentElement.dataset.theme = event.matches ? "dark" : "light";
            updateThemeButton();
        }
    });
}

function randomWord() {
    runQuery("SELECT * FROM words LIMIT 1 OFFSET abs(random() % (SELECT COUNT(*) FROM words))");
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

function csvField(value) {
    const text = value === null || value === undefined ? "" : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function exportResult(format) {
    const { columns, rows } = lastResult;
    let content;

    if (format === "csv") {
        const lines = [columns.map(csvField).join(",")];
        for (const row of rows) {
            lines.push(columns.map((c) => csvField(row[c])).join(","));
        }
        // BOM so Excel opens the accents correctly
        content = "﻿" + lines.join("\r\n") + "\r\n";
    } else if (columns.length === 1) {
        // One column (e.g. SELECT word ...): one value per line, like Palavras_PT-BR.txt
        content = rows.map((row) => row[columns[0]]).join("\n") + "\n";
    } else if (columns.includes("word")) {
        // TXT is a word list: keep only the words
        content = rows.map((row) => row.word).join("\n") + "\n";
    } else {
        const lines = [columns.join("\t")];
        for (const row of rows) {
            lines.push(columns.map((c) => row[c]).join("\t"));
        }
        content = lines.join("\n") + "\n";
    }

    const type = format === "csv" ? "text/csv;charset=utf-8" : "text/plain;charset=utf-8";
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `palavras.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------------------
// Statistics
// ---------------------------------------------------------------------------

let statsDone = false;

function onStatsToggle() {
    const details = document.getElementById("stats");
    if (!details.open || statsDone || !db) {
        if (details.open && !db) {
            document.getElementById("statsSummary").textContent = T.statsLoading;
        }
        return;
    }
    statsDone = true;
    document.getElementById("statsSummary").textContent = T.statsLoading;

    // Let the "Calculating..." text paint before the queries block the page
    setTimeout(renderStats, 30);
}

function renderStats() {
    const byLength = queryRows("SELECT length(word) AS n, COUNT(*) AS c FROM words GROUP BY n ORDER BY n");
    const byLetter = queryRows("SELECT substr(word, 1, 1) AS l, COUNT(*) AS c FROM words GROUP BY l ORDER BY c DESC");
    const longest = queryRows("SELECT word, length(word) AS length FROM words ORDER BY length DESC LIMIT 1")[0];

    const total = byLength.reduce((sum, r) => sum + r.c, 0);
    const avg = byLength.reduce((sum, r) => sum + r.n * r.c, 0) / total;
    const avgText = avg.toLocaleString(navigator.language, { maximumFractionDigits: 1 });
    document.getElementById("statsSummary").textContent = T.statsSummary(formatNumber(total), avgText, longest);

    const pct = (c) => (c / total).toLocaleString(navigator.language, { style: "percent", maximumFractionDigits: 2 });

    renderBarList(document.getElementById("chartLength"), byLength.map((r) => ({
        label: String(r.n),
        value: r.c,
        tooltip: T.lettersTooltip(r.n, formatNumber(r.c), pct(r.c)),
        query: `SELECT * FROM words WHERE length(word) = ${r.n}`,
    })));

    renderBarList(document.getElementById("chartLetter"), byLetter.map((r) => ({
        label: r.l,
        value: r.c,
        tooltip: T.letterTooltip(r.l, formatNumber(r.c), pct(r.c)),
        query: `SELECT * FROM words WHERE substr(word, 1, 1) = ${sqlString(r.l)}`,
    })));
}

// Horizontal bars: label | bar | value. Each row is a button that lists its words.
function renderBarList(container, items) {
    const max = Math.max(...items.map((i) => i.value));
    container.textContent = "";

    for (const item of items) {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "barRow";
        row.title = item.tooltip;
        row.setAttribute("aria-label", item.tooltip);
        row.addEventListener("click", () => {
            runQuery(item.query);
            document.getElementById("preContent").scrollIntoView({ behavior: "smooth" });
        });

        const label = document.createElement("span");
        label.className = "barLabel";
        label.textContent = item.label;

        const track = document.createElement("span");
        track.className = "barTrack";
        const bar = document.createElement("span");
        bar.className = "bar";
        // Keep tiny values visible as a sliver
        bar.style.width = `max(2px, ${(item.value / max) * 100}%)`;
        track.appendChild(bar);

        const value = document.createElement("span");
        value.className = "barValue";
        value.textContent = formatNumber(item.value);

        row.append(label, track, value);
        container.appendChild(row);
    }
}

// ---------------------------------------------------------------------------
// Error modal
// ---------------------------------------------------------------------------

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
