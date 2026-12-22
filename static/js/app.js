// One print up close: tap to open, swipe or arrow keys for the next, tap or Esc to close.
(function () {
    var box = document.querySelector(".lightbox");
    if (!box) return;
    var image = box.querySelector("img");
    var links = Array.prototype.slice.call(document.querySelectorAll("a[data-large]"));
    var current = 0;
    var startX = null;
    var startY = null;
    var swiped = false;

    function show(index) {
        current = (index + links.length) % links.length;
        image.src = links[current].href;
        image.alt = links[current].querySelector("img").alt;
    }

    function open(index) {
        show(index);
        box.hidden = false;
        document.body.classList.add("looking");
    }

    function close() {
        box.hidden = true;
        image.removeAttribute("src");
        document.body.classList.remove("looking");
        links[current].scrollIntoView({ block: "center" });
    }

    links.forEach(function (link, index) {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            open(index);
        });
    });

    box.addEventListener("click", function (event) {
        if (swiped) { swiped = false; return; }
        if (event.target.classList.contains("lightbox-prev")) show(current - 1);
        else if (event.target.classList.contains("lightbox-next")) show(current + 1);
        else close();
    });

    box.addEventListener("touchstart", function (event) {
        swiped = false;
        startX = event.touches.length === 1 ? event.touches[0].clientX : null;
        startY = event.touches.length === 1 ? event.touches[0].clientY : null;
    }, { passive: true });

    box.addEventListener("touchend", function (event) {
        if (startX === null) return;
        var dx = event.changedTouches[0].clientX - startX;
        var dy = event.changedTouches[0].clientY - startY;
        startX = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            swiped = true;
            show(current + (dx < 0 ? 1 : -1));
        }
    }, { passive: true });

    document.addEventListener("keydown", function (event) {
        if (box.hidden) return;
        if (event.key === "Escape") close();
        if (event.key === "ArrowLeft") show(current - 1);
        if (event.key === "ArrowRight") show(current + 1);
    });
})();
