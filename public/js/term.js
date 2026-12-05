/* Terminal theme behaviour: team color transition + Soundwave mascot. Plain JS, no dependencies. */
(function () {
	'use strict';
	var body = document.body, root = document.documentElement;
	var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var team = body.getAttribute('data-team') || 'purple';
	var ss = window.sessionStorage, ls = window.localStorage;
	function sget(k) { try { return ss.getItem(k); } catch (e) { return null; } }
	function sset(k, v) { try { ss.setItem(k, v); } catch (e) {} }
	function sdel(k) { try { ss.removeItem(k); } catch (e) {} }

	/* ---------- color-shift transition ---------- */
	var tx = document.getElementById('tx');
	var busy = false;

	function teamOf(a) {
		var t = a.getAttribute('data-team');
		if (t) return t;
		var p = a.pathname;
		if (p.indexOf('/challenges/red-team') === 0) return 'red';
		if (p.indexOf('/challenges/blue-team') === 0) return 'blue';
		return 'purple';
	}
	function typeInto(el, text, speed, done) {
		var i = 0;
		(function step() {
			el.textContent = text.slice(0, i++);
			if (i <= text.length) setTimeout(step, speed); else done && done();
		})();
	}
	function play(target, go) {
		busy = true;
		var skipped = false;
		function finish() { if (skipped) return; skipped = true; go(); }
		tx.setAttribute('data-team', target);
		tx.innerHTML = '<div class="flood"></div><div class="sweep"></div>';
		tx.className = 'on';
		var flood = tx.firstChild;
		var cmd = target === 'red' ? body.dataset.txRed : target === 'blue' ? body.dataset.txBlue : body.dataset.txHome;
		var lines = (target === 'red' ? body.dataset.txRedLines : target === 'blue' ? body.dataset.txBlueLines : '') || '';
		var win = document.createElement('div');
		win.className = 'win';
		win.innerHTML = '<div class="wb"><span>50undW4v3@portfolio: ~</span><span>● ● ●</span></div><div class="wc"><div><span style="color:#6fb8d8">50undW4v3@portfolio</span><span style="color:#aaa">:~$</span> <span class="cmd"></span></div><div class="out"></div></div>';
		tx.appendChild(win);
		var cmdEl = win.querySelector('.cmd'), out = win.querySelector('.out');
		function end() {
			flood.style.transition = 'opacity .3s';
			flood.style.opacity = '1';
			setTimeout(finish, 320);
		}
		function skip() { finish(); }
		document.addEventListener('keydown', skip, { once: true });
		tx.addEventListener('click', skip, { once: true });
		typeInto(cmdEl, cmd, 24, function () {
			if (target === 'purple' || !lines) { setTimeout(end, 180); return; }
			var arr = lines.split('\n'), n = 0;
			(function next() {
				if (skipped) return;
				if (n < arr.length) {
					var d = document.createElement('div'); d.className = 'l';
					d.textContent = arr[n++]; out.appendChild(d);
					setTimeout(next, 230);
				} else {
					var bar = document.createElement('div'); bar.className = 'bar'; bar.innerHTML = '<i></i>';
					out.appendChild(bar);
					var fill = bar.firstChild, p = 0;
					var iv = setInterval(function () {
						p += 8; fill.style.width = Math.min(p, 100) + '%';
						if (p >= 100) {
							clearInterval(iv);
							var st = document.createElement('div'); st.className = 'stamp show';
							st.textContent = body.dataset.txStamp; tx.appendChild(st);
							tx.classList.add('shake');
							setTimeout(function () {
								tx.classList.add(target === 'red' ? 'glitch' : 'scan');
								setTimeout(end, target === 'red' ? 380 : 560);
							}, 480);
						}
					}, 28);
				}
			})();
		});
	}
	function arrive() {
		var t = sget('tx_enter');
		if (!t) return;
		sdel('tx_enter');
		if (reduce) return;
		tx.setAttribute('data-team', t);
		tx.innerHTML = '';
		tx.className = 'on out';
		if (t !== 'purple') body.classList.add('enter-' + t);
		setTimeout(function () { tx.className = ''; tx.innerHTML = ''; body.classList.remove('enter-red', 'enter-blue'); }, 900);
	}
	document.addEventListener('click', function (e) {
		if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		var a = e.target.closest && e.target.closest('a[href]');
		if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
		if (a.origin !== location.origin) return;
		if (a.pathname === location.pathname && a.hash) return;
		var t = teamOf(a);
		if (reduce || busy) return;
		if (t === team) return;
		e.preventDefault();
		var href = a.href;
		play(t, function () { sset('tx_enter', t); location.href = href; });
	});
	window.addEventListener('pageshow', function (e) {
		if (e.persisted) { busy = false; tx.className = ''; tx.innerHTML = ''; }
	});
	arrive();

	/* ---------- Soundwave mascot ---------- */
	var mc = document.getElementById('mc');
	var btn = document.getElementById('mc-toggle');
	if (!mc) return;
	var imgBody = mc.querySelector('.body'), imgHead = mc.querySelector('.head');
	var SW = 94;        // sprite width in CSS px, before scaling
	var SPEED = 46;     // patrol speed in px per second, constant
	var LEG = 0.19;     // seconds per leg frame
	var S = 0.8;        // scale, taken from the stylesheet (--mcs)
	var isPost = !!document.querySelector('.paper');
	var paused = false;
	var ls = null;
	try { ls = window.localStorage; } catch (e) {}

	function vw() { return Math.max(320, window.innerWidth); }
	function readScale() {
		var v = parseFloat(getComputedStyle(mc).getPropertyValue('--mcs'));
		S = isFinite(v) && v > 0 ? v : 0.8;
	}
	var paperRight = 0;
	function readPaper() {
		var el = document.querySelector('.paper');
		paperRight = el ? el.getBoundingClientRect().right : 0;
	}
	function zone() {
		var w = vw(), sw = SW * S;
		if (isPost) {
			// long-form pages keep the robot beside the article, never over the text
			if (paperRight) {
				var mlo = paperRight + 14, mhi = w - sw - 40, span = mhi - mlo;
				if (span >= 30) {
					if (team === 'blue') return [mlo, mlo + Math.min(46, span)];
					if (team === 'red') return [mhi - Math.min(46, span), mhi];
					return [mlo + span * 0.4, mlo + span * 0.8];
				}
			}
			if (w < 640) {
				if (team === 'red') return [w * 0.5, w - sw - 100];
				if (team === 'blue') return [18, 70];
				return [w * 0.3, w * 0.55];
			}
			if (team === 'red') return [w - sw - 330, w - sw - 150];
			if (team === 'blue') return [40, 190];
			return [w * 0.54, Math.max(w * 0.54 + 40, w * 0.78 - sw)];
		}
		// every other page: full-width patrol, left edge to right edge
		return [6, Math.max(8, w - sw - 6)];
	}

	readScale();
	readPaper();
	var lo = 0, hi = 10, x = 0, dir = 1, frame = 0, legT = 0, last = 0;
	function bounds() {
		var z = zone();
		lo = z[0];
		hi = Math.max(z[0] + 2, z[1]);
		if (x < lo) x = lo;
		if (x > hi) x = hi;
	}
	function setImgs(blink) { imgHead.src = '/mascot/' + team + (blink ? '-blink' : '-head') + '.png'; }
	function setBody(f) { imgBody.src = '/mascot/' + team + '-body' + (f ? 1 : 0) + '.png'; }
	function place() {
		mc.style.transform = 'translateX(' + Math.round(x) + 'px) scale(' + S + ')';
		if (dir < 0) mc.classList.add('left'); else mc.classList.remove('left');
	}

	x = (zone()[0] + zone()[1]) / 2;
	bounds();
	// the sprite arrives in the previous team's colors and changes when the new page starts
	var prev = null;
	try { prev = JSON.parse(sessionStorage.getItem('mc') || 'null'); } catch (e) {}
	if (prev && prev.team && prev.team !== team && !reduce) {
		var t0 = team;
		team = prev.team; setImgs(false); setBody(0);
		setTimeout(function () { team = t0; setImgs(false); setBody(0); }, 260);
	}
	place();

	function setOn(on) {
		paused = !on;
		mc.classList.toggle('paused', paused);
		if (btn) btn.textContent = on ? btn.dataset.on : btn.dataset.off;
		try { ls && ls.setItem('mascot', on ? 'on' : 'off'); } catch (e) {}
		if (!paused) last = 0;
	}
	if (btn) {
		btn.addEventListener('click', function () { setOn(paused); });
		var pref = null;
		try { pref = ls && ls.getItem('mascot'); } catch (e) {}
		setOn(pref !== 'off');
	}

	function loop(ts) {
		requestAnimationFrame(loop);
		if (document.hidden || paused) { last = ts; return; }
		if (!last) last = ts;
		var dt = (ts - last) / 1000;
		last = ts;
		if (!(dt > 0)) return;
		if (dt > 0.06) dt = 0.06;              // dropped frames never become a jump
		x += dir * SPEED * dt;
		if (x >= hi) { x = hi; dir = -1; }
		else if (x <= lo) { x = lo; dir = 1; }
		legT += dt;
		if (legT >= LEG) { legT -= LEG; frame = frame ? 0 : 1; setBody(frame); }
		place();
	}
	if (!reduce) requestAnimationFrame(loop);

	if (!reduce) {
		(function blink() {
			setTimeout(function () {
				if (!document.hidden && !paused) {
					setImgs(true);
					setTimeout(function () { setImgs(false); }, 130);
				}
				blink();
			}, 2600 + Math.random() * 1800);
		})();
		var ticking = false;
		window.addEventListener('pointermove', function (e) {
			if (ticking) return; ticking = true;
			requestAnimationFrame(function () {
				ticking = false;
				var cx = x + (SW * S) / 2, d = e.clientX - cx;
				mc.style.setProperty('--look', Math.abs(d) < 60 ? 0 : d > 0 ? 1 : -1);
			});
		}, { passive: true });
		mc.addEventListener('click', function () { mc.classList.add('hop'); setTimeout(function () { mc.classList.remove('hop'); }, 520); });
		window.addEventListener('beforeunload', function () { try { sessionStorage.setItem('mc', JSON.stringify({ x: x, team: team })); } catch (e) {} });
	}

	// step aside while the page is being scrolled so it never blocks reading
	var hideT = null;
	mc.style.transition = 'opacity .25s ease';
	window.addEventListener('scroll', function () {
		mc.style.opacity = '0';
		clearTimeout(hideT);
		hideT = setTimeout(function () { mc.style.opacity = '1'; }, 650);
	}, { passive: true });

	window.addEventListener('resize', function () { readScale(); readPaper(); bounds(); place(); });

})();
