function getVector(angle) {
  return [Math.cos(angle), Math.sin(angle)];
}

function normalize(x, y) {
  let mag = Math.hypot(x, y);
  return [x / mag, y / mag];
}

function downloadFile(filename, content) {
  const blob = new Blob([content], {type: "text/plain"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}