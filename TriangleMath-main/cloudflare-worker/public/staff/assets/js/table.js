export function createHeading(text) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = text;
    return cell;
}

export function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value || "";
    cell.dir = "auto";
    return cell;
}

export function createRecordRow(headers, record) {
    const row = document.createElement("tr");
    headers.forEach((header, index) => {
        const cell = createCell(record[index]);
        cell.dataset.label = header;
        row.appendChild(cell);
    });
    return row;
}
