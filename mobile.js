/* Phones: Bio, Research and Teaching on one scrolling page; menu links jump to each part */
(function () {
  if (!window.matchMedia("(max-width: 700px)").matches) return;
  var parts = { "index.html": "bio", "research.html": "research", "teaching.html": "teaching" };
  var page = location.pathname.split("/").pop() || "index.html";

  // Research or Teaching opened directly: go to that part of the one-page view
  if (page === "research.html" || page === "teaching.html") {
    location.replace("index.html#" + parts[page]);
    return;
  }

  var onIndex = page === "index.html";
  var links = [].slice.call(document.querySelectorAll("a[href]")).filter(function (a) {
    return parts[a.getAttribute("href")];
  });
  links.forEach(function (a) {
    a.dataset.orig = a.getAttribute("href");
    a.setAttribute("href", (onIndex ? "" : "index.html") + "#" + parts[a.dataset.orig]);
  });
  if (!onIndex) return;

  var main = document.querySelector("main");
  var bio = document.createElement("section");
  bio.id = "bio";
  bio.className = "page-part";
  while (main.firstChild) bio.appendChild(main.firstChild);
  main.appendChild(bio);

  Promise.all(["research", "teaching"].map(function (name) {
    return fetch(name + ".html").then(function (r) {
      if (!r.ok) throw new Error(name);
      return r.text();
    }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      var part = document.createElement("section");
      part.id = name;
      part.className = "page-part";
      part.innerHTML = doc.querySelector("main").innerHTML;
      return part;
    });
  })).then(function (loaded) {
    loaded.forEach(function (part) { main.appendChild(part); });
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
    // underline the menu item of the part currently on screen
    var navLinks = document.querySelectorAll(".banner nav a");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id);
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".page-part").forEach(function (p) { observer.observe(p); });
  }).catch(function () {
    // if loading fails, fall back to the normal separate pages
    links.forEach(function (a) { a.setAttribute("href", a.dataset.orig); });
  });
})();
