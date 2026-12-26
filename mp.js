/* Lightweight LAN Ghost Co-op for The Basement (Survivor Mode).
   Activates ONLY when ?mp=1 (or ?mp=host / ?mp=join) is in the URL.
   Zero impact on normal single-player. */
'use strict';
(() => {
  const qs = new URLSearchParams(location.search);
  if (!qs.has('mp')) return;
  const DM_MODE = (qs.get('mode') || '').toLowerCase() === 'dm';

  const PEER_COLORS = [0x4ef0ff, 0xff9a3a, 0x7dffa8, 0xd185ff];
  const SEND_HZ = 15;
  const SEND_MS = Math.round(1000 / SEND_HZ);

  let ws = null;
  let myId = null;
  let hostId = null;
  let peerCount = 1;
  const peers = new Map(); // id -> { group, targetPos, targetYaw, label, hidden }

  // Corner status pill
  const badge = document.createElement('div');
  badge.style.cssText = [
    'position:fixed', 'top:16px', 'right:20px', 'z-index:55',
    'padding:6px 12px', 'pointer-events:none',
    'background:rgba(7,8,10,0.82)', 'border:1px solid rgba(78,240,255,0.55)',
    'color:#8ef5ff', 'font:600 11px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace',
    'letter-spacing:0.14em', 'text-transform:uppercase'
  ].join(';');
  badge.textContent = 'MP: CONNECTING...';
  document.body.appendChild(badge);

  function updateBadge(extra) {
    if (!ws || ws.readyState !== 1) {
      badge.textContent = 'MP: OFFLINE';
      badge.style.borderColor = 'rgba(255,77,58,0.65)';
      badge.style.color = '#ff8a7a';
      return;
    }
    const role = (myId && hostId && myId === hostId) ? 'HOST' : 'CLIENT';
    const tag = DM_MODE ? 'DM' : 'CO-OP';
    const base = `${tag}: ${role} (${peerCount} ${peerCount === 1 ? 'PLAYER' : 'PLAYERS'})`;
    badge.textContent = extra ? `${base} · ${extra}` : base;
    badge.style.borderColor = role === 'HOST' ? 'rgba(125,255,168,0.65)' : 'rgba(78,240,255,0.65)';
    badge.style.color = role === 'HOST' ? '#7dffa8' : '#8ef5ff';
  }

  function makeLabelSprite(text, hex) {
    const c = document.createElement('canvas');
    c.width = 160; c.height = 48;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(6,10,14,0.78)';
    g.fillRect(4, 6, 152, 36);
    g.strokeStyle = '#' + hex.toString(16).padStart(6, '0');
    g.lineWidth = 3;
    g.strokeRect(4, 6, 152, 36);
    g.fillStyle = '#e7f8ff';
    g.font = '700 22px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 80, 25);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(0.72, 0.22, 1);
    sp.position.set(0, 1.98, 0);
    return sp;
  }

  function createPeerAvatar(id) {
    const idx = Math.max(0, (parseInt(id.replace(/\D/g, ''), 10) || 1) - 1);
    const color = PEER_COLORS[idx % PEER_COLORS.length];
    const g = new THREE.Group();
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x2c343d, roughness: 0.65, metalness: 0.2 });
    const accentMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.4 });
    const visorMat = new THREE.MeshStandardMaterial({ color: 0x051014, emissive: color, emissiveIntensity: 1.25 });

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.20, 0.72, 6, 10), suitMat);
    body.position.set(0, 0.86, 0);
    g.add(body);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.24), accentMat);
    chest.position.set(0, 1.12, -0.02);
    g.add(chest);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), suitMat);
    head.position.set(0, 1.54, 0);
    g.add(head);

    // Visor on local -Z (matches game.js orientation)
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.08, 0.06), visorMat);
    visor.position.set(0, 1.55, -0.14);
    g.add(visor);

    const glow = new THREE.PointLight(color, 0.9, 5.5, 2);
    glow.position.set(0, 1.45, -0.25);
    g.add(glow);

    g.add(makeLabelSprite(id.toUpperCase(), color));
    g.visible = false;
    if (typeof scene !== 'undefined' && scene) scene.add(g);

    const rec = {
      id,
      group: g,
      targetPos: new THREE.Vector3(),
      targetYaw: 0,
      hasPose: false,
      hidden: false,
      inSurv: false
    };
    peers.set(id, rec);
    return rec;
  }

  function removePeer(id) {
    const rec = peers.get(id);
    if (!rec) return;
    if (rec.group && rec.group.parent) rec.group.parent.remove(rec.group);
    peers.delete(id);
  }

  function applyEnemySync(enemies) {
    if (!enemies || !survivorActive) return;
    if (enemies.xeno && typeof survAlien !== 'undefined' && survAlien && survAlien.root) {
      survAlien.root.visible = !!enemies.xeno.v;
      survAlien.root.position.set(enemies.xeno.x, enemies.xeno.y, enemies.xeno.z);
      survAlien.root.rotation.y = enemies.xeno.ry;
    }
    if (enemies.j1 && typeof survJoeGroup !== 'undefined' && survJoeGroup) {
      survJoeGroup.visible = !!enemies.j1.v;
      survJoeGroup.position.set(enemies.j1.x, enemies.j1.y, enemies.j1.z);
      survJoeGroup.rotation.y = enemies.j1.ry;
    }
    if (enemies.j2 && typeof survJoe2Group !== 'undefined' && survJoe2Group) {
      survJoe2Group.visible = !!enemies.j2.v;
      survJoe2Group.position.set(enemies.j2.x, enemies.j2.y, enemies.j2.z);
      survJoe2Group.rotation.y = enemies.j2.ry;
    }
  }

  function connect() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${proto}//${location.host}/ws`);
    ws.addEventListener('open', () => updateBadge());
    ws.addEventListener('close', () => {
      updateBadge();
      setTimeout(connect, 2000);
    });
    ws.addEventListener('message', (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (msg.type === 'welcome') {
        myId = msg.id;
        hostId = msg.host;
        peerCount = (msg.peers || []).length;
        updateBadge();
        return;
      }
      if (msg.type === 'peer_join') {
        hostId = msg.host;
        peerCount = (msg.peers || []).length;
        if (msg.id && msg.id !== myId && !peers.has(msg.id)) createPeerAvatar(msg.id);
        updateBadge();
        return;
      }
      if (msg.type === 'peer_leave') {
        hostId = msg.host;
        peerCount = (msg.peers || []).length;
        if (msg.id) removePeer(msg.id);
        updateBadge();
        return;
      }
      if (msg.type === 'state' && msg.from && msg.from !== myId) {
        let rec = peers.get(msg.from);
        if (!rec) rec = createPeerAvatar(msg.from);
        if (rec.group && !rec.group.parent && typeof scene !== 'undefined' && scene) {
          scene.add(rec.group);
        }
        rec.inSurv = !!msg.surv;
        rec.hidden = !!msg.hid;
        if (typeof msg.x === 'number') {
          const footY = msg.y - (typeof survEyeCur === 'number' ? survEyeCur : 1.62);
          rec.targetPos.set(msg.x, footY, msg.z);
          rec.targetYaw = msg.yaw || 0;
          if (!rec.hasPose) {
            rec.group.position.copy(rec.targetPos);
            rec.group.rotation.y = rec.targetYaw;
            rec.hasPose = true;
          }
        }
        if (myId !== hostId && msg.from === hostId && msg.enemies) {
          applyEnemySync(msg.enemies);
        }
        return;
      }
      if (DM_MODE && msg.type === 'dm_hit' && msg.target === myId) {
        onDmHit(msg.from, msg.dmg || 35, msg.dx || 0, msg.dz || 0);
        return;
      }
      if (DM_MODE && msg.type === 'dm_kill') {
        if (msg.killer === myId) { dmKills++; updateDmHud(); }
        if (typeof toast === 'function') {
          toast(`${(msg.killer || '?').toUpperCase()} ELIMINATED ${(msg.victim || '?').toUpperCase()}!`, 2400);
        }
        return;
      }
      if (DM_MODE && msg.type === 'dm_ping') {
        if (typeof noiseBurst === 'function') {
          try { noiseBurst(0.28, 0.35, 180); } catch (_) {}
        }
        if (typeof toast === 'function') {
          toast(`${(msg.from || 'RIVAL').toUpperCase()} TRIGGERED A DECOY PING!`, 2000);
        }
        return;
      }
    });
  }

  // --- Deathmatch (?mp=1&mode=dm) HUD & Combat ---
  let dmHp = 100, dmKills = 0, dmDeaths = 0, dmLastShot = 0, dmLastPing = 0;
  let dmHud = null, dmHpFill = null, dmFlash = null, dmStatsEl = null;

  function setupDmUi() {
    if (!DM_MODE) return;
    dmHud = document.createElement('div');
    dmHud.style.cssText = [
      'position:fixed', 'top:50px', 'right:20px', 'z-index:55', 'pointer-events:none',
      'min-width:190px', 'padding:8px 12px', 'background:rgba(7,8,10,0.84)',
      'border:1px solid rgba(255,77,58,0.6)', 'color:#ffd6d0',
      'font:600 11px/1.35 ui-monospace,SFMono-Regular,Menlo,monospace', 'letter-spacing:0.12em'
    ].join(';');
    dmStatsEl = document.createElement('div');
    dmStatsEl.textContent = 'K: 0 · D: 0 · 100 HP';
    const barBg = document.createElement('div');
    barBg.style.cssText = 'height:6px;margin-top:6px;background:rgba(255,255,255,0.14);';
    dmHpFill = document.createElement('div');
    dmHpFill.style.cssText = 'height:100%;width:100%;background:#7dffa8;transition:width 0.12s ease,background 0.12s ease;';
    barBg.appendChild(dmHpFill);
    const hint = document.createElement('div');
    hint.style.cssText = 'margin-top:5px;font-size:10px;color:#b7b1a6;letter-spacing:0.08em;';
    hint.textContent = 'F / CLICK: STUN SHOT · Q: PING';
    dmHud.append(dmStatsEl, barBg, hint);
    document.body.appendChild(dmHud);

    dmFlash = document.createElement('div');
    dmFlash.style.cssText = 'position:fixed;inset:0;z-index:54;pointer-events:none;background:rgba(255,36,24,0.0);transition:background 0.18s ease;';
    document.body.appendChild(dmFlash);
  }

  function updateDmHud() {
    if (!DM_MODE || !dmStatsEl || !dmHpFill) return;
    dmStatsEl.textContent = `K: ${dmKills} · D: ${dmDeaths} · ${Math.max(0, Math.round(dmHp))} HP`;
    const pct = Math.max(0, Math.min(100, dmHp));
    dmHpFill.style.width = pct + '%';
    dmHpFill.style.background = pct > 60 ? '#7dffa8' : (pct > 30 ? '#ffb03a' : '#ff4d3a');
  }

  function flashDamage() {
    if (!dmFlash) return;
    dmFlash.style.background = 'rgba(255,36,24,0.38)';
    setTimeout(() => { if (dmFlash) dmFlash.style.background = 'rgba(255,36,24,0.0)'; }, 180);
  }

  function respawnDm() {
    dmHp = 100;
    dmDeaths++;
    updateDmHud();
    if (typeof player !== 'undefined' && player && player.pos) {
      const sx = typeof SURV_X === 'number' ? SURV_X : 70;
      const sy = (typeof SURV_Y === 'number' ? SURV_Y : 0) + (typeof EYE === 'number' ? EYE : 1.62);
      const spots = [
        [sx, sy, 13.8],
        [sx, sy, 7.8],
        [sx + 4.5, sy, 7.8],
        [sx - 4.5, sy, 7.8]
      ];
      const pick = spots[Math.floor(Math.random() * spots.length)];
      player.pos.set(pick[0], pick[1], pick[2]);
    }
    if (typeof toast === 'function') toast('ELIMINATED — RESPAWNED IN BASEMENT', 2200);
  }

  function onDmHit(fromId, dmg, dx, dz) {
    if (!survivorActive) return;
    dmHp -= dmg;
    flashDamage();
    if (typeof noiseBurst === 'function') {
      try { noiseBurst(0.14, 0.25, 160); } catch (_) {}
    }
    if (typeof player !== 'undefined' && player && player.pos) {
      player.pos.x += dx * 0.45;
      player.pos.z += dz * 0.45;
    }
    if (dmHp <= 0) {
      try {
        if (ws && ws.readyState === 1) {
          ws.send(JSON.stringify({ type: 'dm_kill', victim: myId, killer: fromId }));
        }
      } catch (_) {}
      respawnDm();
    } else {
      updateDmHud();
      if (typeof toast === 'function') toast(`HIT BY ${(fromId || 'RIVAL').toUpperCase()} (-${dmg})`, 900);
    }
  }

  function hasDmLineOfSight(ax, az, bx, bz) {
    const check = (typeof survInside === 'function') ? survInside : (typeof inside === 'function' ? inside : null);
    if (!check) return true;
    const dist = Math.hypot(bx - ax, bz - az);
    const steps = Math.max(1, Math.ceil(dist / 0.35));
    for (let i = 1; i < steps; i++) {
      const f = i / steps;
      if (!check(ax + (bx - ax) * f, az + (bz - az) * f)) return false;
    }
    return true;
  }

  function fireDmShot() {
    if (!DM_MODE || !ws || ws.readyState !== 1) return;
    if (typeof survivorActive === 'undefined' || !survivorActive) return;
    if (typeof state !== 'undefined' && state !== 'play') return;
    const now = performance.now();
    if (now - dmLastShot < 1000) return;
    dmLastShot = now;
    if (typeof noiseBurst === 'function') {
      try { noiseBurst(0.12, 0.22, 920); } catch (_) {}
    }
    const yNow = typeof yaw === 'number' ? yaw : 0;
    const fx = -Math.sin(yNow), fz = -Math.cos(yNow);
    let bestId = null, bestDist = 14.0, bestDx = 0, bestDz = 0;
    for (const [id, rec] of peers.entries()) {
      if (!rec.inSurv || !rec.hasPose || rec.hidden) continue;
      const dx = rec.targetPos.x - player.pos.x;
      const dz = rec.targetPos.z - player.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.1 || dist > bestDist) continue;
      const dot = (dx * fx + dz * fz) / dist;
      if (dot > 0.90 && hasDmLineOfSight(player.pos.x, player.pos.z, rec.targetPos.x, rec.targetPos.z)) {
        bestDist = dist;
        bestId = id;
        bestDx = dx / dist;
        bestDz = dz / dist;
      }
    }
    if (bestId) {
      try {
        ws.send(JSON.stringify({ type: 'dm_hit', target: bestId, dmg: 35, dx: +bestDx.toFixed(3), dz: +bestDz.toFixed(3) }));
      } catch (_) {}
      if (typeof toast === 'function') toast(`HIT ${bestId.toUpperCase()}!`, 700);
    }
  }

  function sendDmPing() {
    if (!DM_MODE || !ws || ws.readyState !== 1) return;
    if (typeof survivorActive === 'undefined' || !survivorActive) return;
    const now = performance.now();
    if (now - dmLastPing < 4000) return;
    dmLastPing = now;
    if (typeof noiseBurst === 'function') {
      try { noiseBurst(0.28, 0.35, 180); } catch (_) {}
    }
    try { ws.send(JSON.stringify({ type: 'dm_ping' })); } catch (_) {}
    if (typeof toast === 'function') toast('DECOY PING SENT', 1000);
  }

  if (DM_MODE) {
    setupDmUi();
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyF') fireDmShot();
      else if (e.code === 'KeyQ') sendDmPing();
    });
    window.addEventListener('mousedown', (e) => {
      if (e.button === 0 && document.pointerLockElement) fireDmShot();
    });
  }

  // Send local pose at 15 Hz
  setInterval(() => {
    if (!ws || ws.readyState !== 1 || !myId) return;
    if (typeof player === 'undefined' || !player || !player.pos) return;
    const inSurv = (typeof survivorActive !== 'undefined') && survivorActive;
    const payload = {
      type: 'state',
      surv: inSurv,
      x: +player.pos.x.toFixed(3),
      y: +player.pos.y.toFixed(3),
      z: +player.pos.z.toFixed(3),
      yaw: +(typeof yaw === 'number' ? yaw : 0).toFixed(3),
      hid: inSurv && typeof isPlayerHiddenInSurvLocker === 'function' ? !!isPlayerHiddenInSurvLocker() : false
    };
    if (myId === hostId && inSurv) {
      const e = {};
      if (typeof survAlien !== 'undefined' && survAlien && survAlien.root) {
        e.xeno = {
          v: survAlien.root.visible ? 1 : 0,
          x: +survAlien.root.position.x.toFixed(3),
          y: +survAlien.root.position.y.toFixed(3),
          z: +survAlien.root.position.z.toFixed(3),
          ry: +survAlien.root.rotation.y.toFixed(3)
        };
      }
      if (typeof survJoeGroup !== 'undefined' && survJoeGroup) {
        e.j1 = {
          v: survJoeGroup.visible ? 1 : 0,
          x: +survJoeGroup.position.x.toFixed(3),
          y: +survJoeGroup.position.y.toFixed(3),
          z: +survJoeGroup.position.z.toFixed(3),
          ry: +survJoeGroup.rotation.y.toFixed(3)
        };
      }
      if (typeof survJoe2Group !== 'undefined' && survJoe2Group) {
        e.j2 = {
          v: survJoe2Group.visible ? 1 : 0,
          x: +survJoe2Group.position.x.toFixed(3),
          y: +survJoe2Group.position.y.toFixed(3),
          z: +survJoe2Group.position.z.toFixed(3),
          ry: +survJoe2Group.rotation.y.toFixed(3)
        };
      }
      payload.enemies = e;
    }
    try { ws.send(JSON.stringify(payload)); } catch (_) {}
  }, SEND_MS);

  // Smooth interpolation loop
  function tick() {
    requestAnimationFrame(tick);
    const localSurv = (typeof survivorActive !== 'undefined') && survivorActive;
    for (const rec of peers.values()) {
      const show = localSurv && rec.inSurv && rec.hasPose && !rec.hidden;
      rec.group.visible = show;
      if (!show) continue;
      rec.group.position.lerp(rec.targetPos, 0.25);
      let dy = rec.targetYaw - rec.group.rotation.y;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      rec.group.rotation.y += dy * 0.25;
    }
  }

  connect();
  requestAnimationFrame(tick);
})();
