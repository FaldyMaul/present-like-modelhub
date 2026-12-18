/* Guide: build the contents list from the h2 and h3 headings and highlight the chapter in view. */
(function () {
  var list = document.querySelector("#toc ol"), links = [];
  document.querySelectorAll("#doc h2, #doc h3").forEach(function (h, i) {
    if (!h.id) h.id = "s" + i;
    var li = document.createElement("li"), a = document.createElement("a");
    li.className = h.tagName.toLowerCase(); a.href = "#" + h.id; a.textContent = h.textContent.replace(/^(\d+)(?=\D)/, "$1 · "); li.appendChild(a); list.appendChild(li); links.push([h, a]);
  });
  function mark() { var cur = links[0]; links.forEach(function (l) { if (l[0].getBoundingClientRect().top < 140) cur = l; }); links.forEach(function (l) { l[1].classList.toggle("cur", l === cur); }); }
  addEventListener("scroll", mark, { passive: true }); mark();
})();
