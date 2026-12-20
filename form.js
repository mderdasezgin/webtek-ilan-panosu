const form = document.querySelector("#basvuru");
form.addEventListener("submit", function (olay) {
  olay.preventDefault();
  document.querySelector("#basvuru-ileti").textContent = "Başvurunuz alındı.";
  form.reset();
});
