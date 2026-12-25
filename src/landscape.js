// Deterministic scenery, drawn at twice the design resolution.
export function landscape(canvas, scene) {
  const c = canvas.getContext("2d");
  canvas.width = 2400;
  canvas.height = 640;
  c.scale(2, 2);
  let seed = scene + 125;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sun = [825, 740, 915, 790][scene];
  function gradient(y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function rect(color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function circle(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  rect(
    gradient(0, 215, "#625484", "#c9819b", "#ffab87", "#ffdb99"),
    0,
    0,
    1200,
    215,
  );
  const glow = c.createRadialGradient(sun, 132, 25, sun, 132, 335);
  glow.addColorStop(0, "#ffcd86");
  glow.addColorStop(0.32, "#ff9e6066");
  glow.addColorStop(1, "#ffc19400");
  rect(glow, 0, 0, 1200, 215);
  for (let i = 0; i < 130; i++)
    circle(rand() * 1200, rand() * 90, rand() * 0.9, "#ffedd699");
  circle(sun, 132, 44, "#ffefbe");
  for (let i = 0; i < 65; i++) {
    const x = rand() * 1200,
      y = rand() * 140;
    for (let j = 0; j < 12; j++)
      rect(
        "#ffd5ae10",
        x + rand() * 90,
        y + rand() * 5,
        rand() * 85,
        rand() * 1.7,
      );
  }
  function pine(x, y, h, color) {
    rect(color, x - h * 0.012, y - h, h * 0.024, h);
    c.beginPath();
    for (let s of [-1, 1]) {
      c.moveTo(x, y - h);
      for (let i = 1; i < 40; i++) {
        const w = (0.018 + i * 0.0036) * h * s;
        const top = y - h + i * h * 0.024;
        c.lineTo(x + w * (0.55 + 0.6 * rand()), top);
        c.lineTo(x + w * 0.32, top - h * 0.04);
      }
      c.lineTo(x, y);
    }
    c.fill();
  }
  function ridge(points, color, depth, trees = 0) {
    const phases = Array.from({ length: 8 }, () => rand() * 200);
    for (let x = 0; x < 1200; x++) {
      const t = (x / 1200) * (points.length - 1),
        i = Math.floor(t);
      const noise = phases.reduce(
        (v, p, k) => v + Math.sin(x * 0.023 * 2 ** k + p) * 11 * 0.57 ** k,
        0,
      );
      const y = points[i] + (points[i + 1] - points[i]) * (t - i) + noise;
      if (y >= depth) continue;
      rect(color, x, y, 1.1, depth - y);
      if (trees && rand() < 0.36) pine(x, y + 2, rand() * trees + 3, color);
    }
  }
  ridge(
    [80, 140, 60, 120, 90, 130, 97, 156, 117, 173, 143, 90, 130],
    "#bf7276",
    215,
  );
  ridge(
    [110, 80, 120, 100, 145, 94, 151, 135, 180, 155, 127, 155, 75],
    "#925a70",
    215,
  );
  ridge(
    [90, 130, 80, 132, 90, 166, 144, 182, 196, 187, 156, 114, 98],
    "#664562",
    215,
    5,
  );
  ridge(
    [90, 95, 145, 70, 145, 125, 180, 191, 230, 210, 166, 145, 114],
    "#413452",
    215,
    11,
  );
  rect(gradient(214, 320, "#e39582", "#975d79", "#443550"), 0, 214, 1200, 106);
  for (let i = 0; i < 2200; i++) {
    const y = rand() * 106;
    rect(
      rand() < 0.5 ? "#361e4530" : "#ffc39840",
      rand() * 1200,
      214 + y,
      rand() * 55,
      0.3 + rand(),
    );
    if (i < 340)
      rect(
        "#ffdf927d",
        sun + (rand() - 0.63) * (60 + y),
        214 + y,
        rand() * 36,
        rand() * 1.6,
      );
  }
  ridge(
    [90, 125, 92, 120, 170, 192, 232, 275, 290, 275, 220, 180, 158],
    "#27223c",
    237,
    24,
  );
  ridge(
    [150, 122, 120, 176, 188, 240, 260, 350, 380, 330, 266, 235, 176],
    "#19182d",
    280,
    48,
  );
  ridge(
    [190, 140, 190, 170, 234, 277, 315, 360, 370, 330, 300, 270, 210],
    "#101123",
    340,
    73,
  );
  for (const [x, h] of [
    [395, 196],
    [458, 162],
    [512, 113],
    [553, 128],
    [1080, 162],
    [1125, 211],
    [1170, 254],
    [1030, 104],
  ])
    pine(x, 328, h, "#101123");
  for (let i = 0; i < 6; i++) {
    const x = sun - 166 + i * 15,
      y = 75 + rand() * 29,
      w = 3 + rand() * 5;
    c.beginPath();
    c.moveTo(x - w, y - 3);
    c.quadraticCurveTo(x - 2, y - 3, x, y);
    c.quadraticCurveTo(x + 2, y - 4, x + w, y - 4);
    c.strokeStyle = "#442c45";
    c.stroke();
  }
  for (let i = 0; i < 180000; i++)
    rect(
      rand() < 0.5 ? "#ffffff0c" : "#1004230c",
      rand() * 1200,
      rand() * 320,
      0.8,
      0.8,
    );
}
