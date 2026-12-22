// The thoughts are read when the page opens, so a new one shows without publishing the site.
// On the tailnet the compose page answers, and a box to write one appears; the public copy has none.
(function () {
    var list = document.getElementById("thoughts");
    var here = document.currentScript.src;   // .../static/js/thoughts.js, at any address
    var root = new URL("../../", here);
    var limit = Number(list.getAttribute("data-limit")) || 0;   // the front page shows a few

    function add(parent, tag, className, text) {
        var node = document.createElement(tag);
        node.className = className;
        if (text) node.textContent = text;   // never as HTML
        parent.appendChild(node);
        return node;
    }

    function when(at) {   // "2026-12-22T14:05" -> "22-12-2026 · 14:05"
        var m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)$/.exec(at);
        return m ? Number(m[3]) + "-" + Number(m[2]) + "-" + m[1] + " · " + m[4] : at;
    }

    function compose() {
        var form = document.createElement("form");
        form.className = "compose mat";
        form.method = "post";
        form.action = new URL("write/post", root).href;
        var back = add(form, "input", "");
        back.type = "hidden";
        back.name = "back";
        back.value = "thoughts";
        var text = add(form, "textarea", "");
        text.name = "text";
        text.rows = 3;
        text.maxLength = 280;
        text.required = true;
        text.placeholder = "what's on your mind";
        var foot = add(form, "div", "compose-foot");
        var manage = add(foot, "a", "", "delete one");
        manage.href = new URL("write/", root).href;
        add(foot, "button", "btn", "post").type = "submit";
        list.parentNode.insertBefore(form, list);
    }

    if (!limit) {   // writing is on the thoughts page only
        fetch(new URL("write/", root), { cache: "no-store" })
            .then(function (answer) { if (answer.ok) compose(); })
            .catch(function () {});
    }

    fetch(new URL("thoughts.json", root), { cache: "no-store" })
        .then(function (answer) { return answer.ok ? answer.json() : []; })
        .then(function (thoughts) {
            if (!thoughts.length) return;
            list.textContent = "";
            if (limit) {
                thoughts = thoughts.slice(0, limit);
                list.parentNode.hidden = false;
            }
            thoughts.forEach(function (thought) {
                var card = add(list, "article", "thought");
                var quote = thought.quote;
                if (quote && !thought.text) add(card, "p", "thought-kind", "Diego Aurelius cosigned");
                if (thought.text) add(card, "p", "thought-text", thought.text);
                if (quote) {
                    var block = add(card, "blockquote", thought.text ? "thought-quote cited" : "thought-quote");
                    add(block, "p", "", quote.text);
                    var source = add(block, "cite", "", quote.author + ", ");
                    add(source, "span", "book", quote.title);
                    source.appendChild(document.createTextNode(", p. " + quote.page));
                }
                var by = add(card, "p", "thought-by");
                add(by, "span", "", quote && !thought.text ? "" : "Diego Aurelius");   // already named above
                add(by, "span", "", when(thought.at));
            });
        })
        .catch(function () { list.textContent = "The thoughts didn't load."; });
})();
