
// Calculate and save the result
async function calculate() {
    let a = Number(document.getElementById("num1").value);
    let b = Number(document.getElementById("num2").value);
    let op = document.getElementById("operator").value;

    if (
        document.getElementById("num1").value.trim() === "" ||
        document.getElementById("num2").value.trim() === "" ||
        !Number.isFinite(a) ||
        !Number.isFinite(b)
    ) {
        document.getElementById("result").innerText =
            "Please enter valid numbers";
        return;
    }

    if (op === "/" && b === 0) {
        document.getElementById("result").innerText =
            "Cannot divide by zero";
        return;
    }

    let result;

    if (op === "+") {
        result = a + b;
    } else if (op === "-") {
        result = a - b;
    } else if (op === "*") {
        result = a * b;
    } else if (op === "/") {
        result = a / b;
    }

    document.getElementById("result").innerText =
        "Result: " + result;

    try {
        const response = await fetch("/api/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                number1: a,
                operator: op,
                number2: b
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to save calculation");
        }

        document.getElementById("result").innerText +=
            " (Saved to cloud database)";

        await loadHistory();

    } catch (error) {
        document.getElementById("result").innerText +=
            " (Database error: " + error.message + ")";
    }
}


// Create the history section
function createHistorySection() {
    let section = document.getElementById("history");

    if (!section) {
        section = document.createElement("div");
        section.id = "history";

        const resultElement = document.getElementById("result");
        resultElement.insertAdjacentElement("afterend", section);
    }

    return section;
}


// Retrieve calculation history
async function loadHistory() {
    const section = createHistorySection();

    try {
        const response = await fetch("/api/history");

        if (!response.ok) {
            throw new Error("Unable to load history");
        }

        const records = await response.json();

        section.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent = "Calculation History";
        section.appendChild(heading);

        if (records.length === 0) {
            const message = document.createElement("p");
            message.textContent = "No previous calculations.";
            section.appendChild(message);
        }

        records.forEach(item => {
            const entry = document.createElement("p");

            entry.textContent =
                `${item.number1} ${item.operator} ${item.number2} = ${item.result}`;

            section.appendChild(entry);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Clear History";
        deleteButton.onclick = deleteHistory;

        section.appendChild(deleteButton);

    } catch (error) {
        section.textContent = "Unable to load calculation history.";
        console.error(error);
    }
}


// Delete all calculation history
async function deleteHistory() {
    if (!confirm("Are you sure you want to delete all history?")) {
        return;
    }

    try {
        const response = await fetch("/api/history", {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete history");
        }

        await loadHistory();

        document.getElementById("result").innerText =
            "Calculation history deleted.";

    } catch (error) {
        alert(error.message);
    }
}


// Load history when the application opens
window.addEventListener("DOMContentLoaded", loadHistory);
