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
	var SW = 94;
	var pref = ls && ls.getItem('mascot');
	function setOn(on) {
		mc.classList.toggle('off', !on);
		if (btn) btn.textContent = on ? btn.dataset.on : btn.dataset.off;
		try { ls.setItem('mascot', on ? 'on' : 'off'); } catch (e) {}
	}
	if (btn) btn.addEventListener('click', function () { setOn(mc.classList.contains('off')); });
	if (pref === 'off') setOn(false);
	else if (btn) btn.textContent = btn.dataset.on;

	function vw() { return Math.max(320, window.innerWidth); }
	function sc() { return vw() < 640 ? 0.5 : 0.8; }
	function zone() {
		var w = vw(), s = sc(), sw = SW * s;
		if (w < 640) {
			// small screens: a short walk along the footer strip, clear of the toggle
			if (team === 'red') return [w * 0.5, w - sw - 96];
			if (team === 'blue') return [18, 70];
			return [w * 0.3, w * 0.55];
		}
		if (team === 'red') return [w - sw - 330, w - sw - 150];
		if (team === 'blue') return [40, 190];
		return [w * 0.54, Math.max(w * 0.54 + 40, w * 0.78 - sw)];
	}
	function pick() { var z = zone(); return z[0] + Math.random() * (z[1] - z[0]); }
	var frame = 0, x, target, walking = false, blinkT = null;
	function setImgs(blink) {
		imgHead.src = '/mascot/' + team + (blink ? '-blink' : '-head') + '.png';
	}
	function setBody() { imgBody.src = '/mascot/' + team + '-body' + frame + '.png'; }
	function place() { mc.style.transform = 'translateX(' + Math.round(x) + 'px) scale(' + sc() + ')'; }
	var prev = null;
	try { prev = JSON.parse(sget('mc') || 'null'); } catch (e) {}
	var z0 = zone();
	x = prev && typeof prev.x === 'number' && !reduce ? Math.min(prev.x, vw() - 60) : (z0[0] + z0[1]) / 2;
	target = reduce ? x : pick();
	if (reduce) { x = (z0[0] + z0[1]) / 2; target = x; }
	// the sprite starts in the previous team's colors and changes color when the new team page begins
	if (prev && prev.team && prev.team !== team && !reduce) {
		var t0 = team; team = prev.team; setImgs(false); setBody(); team = t0;
		setTimeout(function () { setImgs(false); setBody(); }, 250);
		target = pick();
	}
	place();

	var last = 0, legT = 0, speed = 70, wanderT = 0;
	function loop(ts) {
		requestAnimationFrame(loop);
		if (document.hidden || mc.classList.contains('off') || reduce) { last = ts; return; }
		var dt = Math.min(0.1, (ts - (last || ts)) / 1000); last = ts;
		var dx = target - x;
		if (Math.abs(dx) > 1.5) {
			var step = Math.min(Math.abs(dx), speed * dt) * Math.sign(dx);
			x += step; place();
			if (!walking) { walking = true; mc.classList.add('walk'); }
			legT += dt; if (legT > 0.18) { legT = 0; frame = frame ? 0 : 1; setBody(); }
		} else {
			if (walking) { walking = false; mc.classList.remove('walk'); frame = 0; setBody(); sset('mc', JSON.stringify({ x: x, team: team })); wanderT = performance.now() + 3500 + Math.random() * 5000; }
			else if (performance.now() > wanderT) { target = pick(); speed = 55 + Math.random() * 30; }
		}
	}
	// the mascot steps aside while the page is being scrolled, so it never blocks reading
	var hideT = null;
	mc.style.transition = 'opacity .25s ease';
	window.addEventListener('scroll', function () {
		mc.style.opacity = '0';
		clearTimeout(hideT);
		hideT = setTimeout(function () { mc.style.opacity = '1'; }, 650);
	}, { passive: true });
	if (!reduce) {
		requestAnimationFrame(loop);
		(function blink() {
			blinkT = setTimeout(function () {
				if (!document.hidden) { setImgs(true); setTimeout(function () { setImgs(false); }, 130); }
				blink();
			}, 2200 + Math.random() * 2600);
		})();
		var ticking = false;
		window.addEventListener('pointermove', function (e) {
			if (ticking) return; ticking = true;
			requestAnimationFrame(function () {
				ticking = false;
				var cx = x + SW / 2, d = e.clientX - cx;
				mc.style.setProperty('--look', Math.abs(d) < 60 ? 0 : d > 0 ? 1 : -1);
			});
		}, { passive: true });
		mc.addEventListener('pointerenter', function () { mc.classList.add('hop'); setTimeout(function () { mc.classList.remove('hop'); }, 520); });
		mc.addEventListener('click', function () { mc.classList.add('hop'); setTimeout(function () { mc.classList.remove('hop'); }, 520); });
		window.addEventListener('beforeunload', function () { sset('mc', JSON.stringify({ x: x, team: team })); });
	}
	window.addEventListener('resize', function () { var z = zone(); x = Math.min(Math.max(x, z[0]), z[1]); target = x; mc.style.opacity = ''; place(); });
})();
