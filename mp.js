/* Lightweight LAN Ghost Co-op for The Basement (Survivor Mode).
   Activates ONLY when ?mp=1 (or ?mp=host / ?mp=join) is in the URL.
   Zero impact on normal single-player. */
'use strict';
(() => {
  const qs = new URLSearchParams(location.search);
  if (!qs.has('mp')) return;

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
    const base = `MP: ${role} (${peerCount} ${peerCount === 1 ? 'PLAYER' : 'PLAYERS'})`;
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
      }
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
