/*
 * Card template for visual reports (GEMINI.md section 8).
 *
 * Purpose: the agent sends only the points. This file draws them. Thus each panel costs fewer tokens.
 * This file contains layout code only. It must never contain user data.
 *
 * Use in a panel:
 *   <div id="mg">If the cards do not show, tell me and I will send plain text.</div>
 *   <script src="(address of this file)"></script>
 *   <script>MG.cards({ v: [...], c: [...] }, "mg")</script>
 *
 * Data format:
 *   v: [kind, title, subtitle]          The verdict line. The subtitle is optional.
 *   c: a list of cards. Each card can have:
 *     k: kind                           "bad" (broken), "warn" (needs the user), "ok" (verified), "info"
 *     t: title                          Plain words.
 *     s: sentence                       What it means for the user.
 *     g: tag                            For example an evidence label: "Measured", "Not checked".
 *     f: [step, step, ...]              Picture: a flow of steps. The last step gets the colour.
 *     b: [[label, percent, value, kind], ...]   Picture: size bars. The kind is optional.
 *     d: [before, after]                Picture: a change.
 *     l: [question, explanation]        A closed "What is ...?" part.
 *     a: [answer, answer, ...]          Pick-one answers. "Explain first" and "You decide" are added.
 *
 * All text goes in with textContent, so text from the agent cannot become HTML.
 */
(function () {
  var R = { bad: "danger", warn: "warning", ok: "success", info: "accent" };
  var CHIP = "padding:4px 10px;border-radius:999px;font-size:12px;";
  function el(tag, css, text) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text != null) e.textContent = text;
    return e;
  }
  function tint(k) {
    var r = R[k] || "accent";
    return "background:var(--bg-" + r + ");color:var(--text-" + r + ");";
  }
  function chip(k, text, extra) {
    return el("span", (k ? tint(k) : "background:var(--bg-neutral);color:var(--text-secondary);") + CHIP + (extra || ""), text);
  }
  window.MG = {
    version: "1",
    cards: function (d, id) {
      var root = document.getElementById(id), picks = {}, asks = 0, count, err;
      root.textContent = "";
      if (d.v) {
        var v = el("div", tint(d.v[0]) + "border-radius:16px;padding:14px 18px;margin:0 0 14px");
        v.appendChild(el("div", "font-size:16px;font-weight:500", d.v[1]));
        if (d.v[2]) v.appendChild(el("div", "font-size:13px", d.v[2]));
        root.appendChild(v);
      }
      (d.c || []).forEach(function (c, i) {
        var no = i + 1, btns = [];
        var q = el("div", "display:grid;grid-template-columns:52px minmax(0,1fr);gap:14px;background:var(--surface-2);border:0.5px solid var(--border);border-radius:16px;padding:14px 16px;margin:0 0 12px");
        q.appendChild(el("div", tint(c.k) + "width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:500", no));
        var body = el("div");
        q.appendChild(body);
        var t = el("div", "font-size:16px;font-weight:500;display:flex;gap:8px;align-items:center;flex-wrap:wrap;color:var(--text-primary)", c.t);
        if (c.g) t.appendChild(chip(c.k, c.g, "font-weight:400"));
        body.appendChild(t);
        if (c.s) body.appendChild(el("div", "font-size:14px;line-height:1.5;color:var(--text-secondary);margin:2px 0 8px", c.s));
        if (c.f) {
          var f = el("div", "display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 8px");
          c.f.forEach(function (step, n) {
            if (n) f.appendChild(el("span", "color:var(--text-muted)", "→"));
            f.appendChild(chip(n === c.f.length - 1 ? c.k : null, step));
          });
          body.appendChild(f);
        }
        (c.b || []).forEach(function (r) {
          var w = el("div", "display:grid;grid-template-columns:150px minmax(0,1fr) 80px;gap:10px;align-items:center;font-size:13px;margin:0 0 6px;color:var(--text-primary)");
          w.appendChild(el("span", "", r[0]));
          var track = el("div");
          track.appendChild(el("div", "height:12px;border-radius:6px;width:" + Math.max(1, Math.min(100, Number(r[1]) || 0)) + "%;background:var(--fill-" + (R[r[3] || c.k] || "accent") + ")"));
          w.appendChild(track);
          w.appendChild(el("span", "text-align:right;color:var(--text-secondary)", r[2]));
          body.appendChild(w);
        });
        if (c.d) {
          var ch = el("div", "display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 8px");
          ch.appendChild(chip(null, c.d[0], "text-decoration:line-through"));
          ch.appendChild(el("span", "color:var(--text-muted)", "→"));
          ch.appendChild(chip(c.k, c.d[1]));
          body.appendChild(ch);
        }
        var row = el("div", "display:flex;gap:8px;flex-wrap:wrap;align-items:center");
        if (c.a) {
          asks++;
          c.a.concat(["Explain first", "You decide"]).forEach(function (a) {
            var x = el("button", "", a);
            x.type = "button";
            x.onclick = function () {
              btns.forEach(function (y) { y.style.cssText = ""; });
              x.style.cssText = tint("info") + "border-color:var(--border-accent)";
              picks[no] = a;
              count.textContent = Object.keys(picks).length + " of " + asks + " answered";
              err.textContent = "";
            };
            btns.push(x);
            row.appendChild(x);
          });
        }
        if (c.l) {
          var learn = el("div", "grid-column:1/-1;background:var(--bg-tint-violet);color:var(--text-tint-violet);border-radius:12px;padding:10px 14px;font-size:13px;line-height:1.55", c.l[1]);
          learn.hidden = true;
          var why = el("button", "border:0;background:none;color:var(--text-accent);font-size:12px;padding:4px 0", c.l[0]);
          why.type = "button";
          why.onclick = function () { learn.hidden = !learn.hidden; };
          row.appendChild(why);
          q.appendChild(learn);
        }
        if (row.childNodes.length) body.appendChild(row);
        root.appendChild(q);
      });
      if (asks) {
        var foot = el("div", "display:flex;gap:12px;align-items:center;flex-wrap:wrap");
        var send = el("button", "background:var(--fill-primary);color:var(--on-primary);border-color:transparent", "Send my answers ↗");
        send.type = "button";
        count = el("span", "font-size:13px;color:var(--text-secondary)", "0 of " + asks + " answered");
        err = el("span", "font-size:13px;color:var(--text-danger)");
        send.onclick = function () {
          var keys = Object.keys(picks).sort(function (a, b) { return a - b; });
          if (!keys.length) { err.textContent = "Pick an answer on one card first"; return; }
          sendPrompt("My answers: " + keys.map(function (n) { return n + ") " + picks[n]; }).join("; ") + ".");
        };
        foot.appendChild(send);
        foot.appendChild(count);
        foot.appendChild(err);
        root.appendChild(foot);
      }
    }
  };
})();
