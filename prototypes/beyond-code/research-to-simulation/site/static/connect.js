/* Look-alike connector workspaces for the path-planning demo. */
(function () {
  const root = document.getElementById("cx-app");
  const id = (root.dataset.platform || "").toLowerCase();
  const COLS = 20;
  const ROWS = 14;
  const START = [1, 1];
  const GOAL = [18, 12];
  const BLOCKS = [[5, 2], [5, 3], [5, 4], [5, 5], [5, 6], [5, 7], [10, 6], [10, 7], [10, 8], [10, 9], [10, 10], [10, 11], [14, 3], [14, 4], [14, 5], [15, 5], [16, 5]];
  const PATH = [[1, 1], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [4, 6], [4, 7], [4, 8], [5, 8], [6, 8], [7, 8], [8, 8], [9, 8], [9, 9], [9, 10], [9, 11], [9, 12], [10, 12], [11, 12], [12, 12], [13, 12], [14, 12], [15, 12], [16, 12], [17, 12], [18, 12]];

  const P = {
    autocad: { name: "AutoCAD", file: "path-planning.dwg", ribbon: ["Home", "Insert", "Annotate", "View"], tools: ["Line", "Polyline", "Rectangle", "Move", "Hatch"], props: [["Layer", "PATH"], ["Color", "ByLayer"], ["Units", "millimeters"]], status: "Command: _PLINE  — model space, not simulated", url: "https://www.autodesk.com/products/autocad/overview" },
    tinkercad: { name: "Tinkercad", file: "Path planning grid", ribbon: ["Design", "Shapes", "Codeblocks"], tools: ["Box", "Cylinder", "Hole", "Workplane", "Group"], props: [["Shape", "Box obstacle"], ["Size", "1 × 1 × 1"], ["Color", "Red"]], status: "Workplane ready. Simulation has not run.", url: "https://www.tinkercad.com/" },
    simscale: { name: "SimScale", file: "Grid world — path planning", ribbon: ["Geometry", "Mesh", "Simulation", "Results"], tools: ["CAD import", "Mesh", "Incompressible", "Run"], props: [["Study", "Discrete search"], ["Domain", "20 × 14 cells"], ["Status", "Not run"]], status: "Simulation tree. No solve has been started.", url: "https://www.simscale.com/" },
    matlab: { name: "Simulink", file: "path_planner.slx", ribbon: ["Simulation", "Library", "Debug"], tools: ["Start", "Goal", "Obstacle", "A* block", "Scope"], props: [["Solver", "Discrete"], ["Step", "1 cell"], ["Heuristic", "Manhattan"]], status: "Model is open. Simulation has not been started.", url: "https://www.mathworks.com/products/simulink.html" },
    gazebo: { name: "Gazebo", file: "grid_world.world", ribbon: ["File", "Edit", "View", "Window"], tools: ["Box", "Ground", "Light", "Robot"], props: [["World", "grid_world"], ["Physics", "paused"], ["Real time", "0.00"]], status: "World loaded. Physics is paused.", url: "https://gazebosim.org/" },
    webots: { name: "Webots", file: "path_planning.wbt", ribbon: ["File", "Edit", "View", "Tools"], tools: ["Scene tree", "Floor", "Obstacle", "Robot"], props: [["World", "path_planning"], ["Step", "32 ms"], ["State", "Not started"]], status: "World is loaded. The simulation has not been played.", url: "https://cyberbotics.com/" },
    unity: { name: "Unity", file: "GridWorld", ribbon: ["File", "Edit", "Assets", "GameObject"], tools: ["Main Camera", "Directional Light", "Grid", "Agent"], props: [["Tag", "Agent"], ["Layer", "Default"], ["Script", "GridPlanner"]], status: "Scene view. Press Play to preview the path. Not started.", url: "https://unity.com/" },
    unreal: { name: "Unreal Engine", file: "GridWorld", ribbon: ["File", "Edit", "Window", "Build"], tools: ["Floor", "Obstacle", "Player Start", "Nav Mesh"], props: [["Actor", "GridAgent"], ["Mobility", "Movable"], ["Nav", "Not built"]], status: "Viewport. Simulation has not been played.", url: "https://www.unrealengine.com/" },
    ansys: { name: "ANSYS Workbench", file: "PathPlanning", ribbon: ["Project", "Units", "View"], tools: ["Geometry", "Mesh", "Setup", "Solution", "Results"], props: [["System", "Discrete path"], ["Cells", "20 × 14"], ["State", "Update required"]], status: "Project schematic. Solution has not been updated.", url: "https://www.ansys.com/" },
    comsol: { name: "COMSOL Multiphysics", file: "path_planning.mph", ribbon: ["Home", "Definitions", "Geometry", "Study"], tools: ["Model Builder", "Geometry", "Materials", "Study"], props: [["Component", "comp1"], ["Study", "Stationary"], ["State", "Not computed"]], status: "Graphics window. Study has not been computed.", url: "https://www.comsol.com/" },
    blender: { name: "Blender", file: "path-planning.blend", ribbon: ["Layout", "Modeling", "Sculpting"], tools: ["Select", "Move", "Rotate", "Scale"], props: [["Object", "Grid"], ["Mode", "Object"], ["Frame", "1"]], status: "3D Viewport. Timeline is at frame 1. Not played.", url: "https://www.blender.org/" },
    mujoco: { name: "MuJoCo", file: "grid_world.xml", ribbon: ["Simulate", "Reload", "Pause"], tools: ["grid_world", "agent", "obstacles", "goal"], props: [["timestep", "0.002"], ["paused", "true"], ["step", "0"]], status: "viewer: paused at step 0", url: "https://mujoco.org/" },
    isaac: { name: "Isaac Sim", file: "GridWorld", ribbon: ["File", "Create", "Window"], tools: ["Stage", "World", "Robot", "Obstacles"], props: [["USD", "GridWorld.usd"], ["Physics", "Paused"], ["Timeline", "0"]], status: "Viewport. Timeline has not been played.", url: "https://developer.nvidia.com/isaac/sim" },
    openmodelica: { name: "OpenModelica", file: "PathPlanner.mo", ribbon: ["File", "Modeling", "Simulation", "Plotting"], tools: ["Start", "Goal", "Wall", "Planner"], props: [["Class", "PathPlanner"], ["Stop time", "1"], ["State", "Not simulated"]], status: "Diagram view. Simulation has not been started.", url: "https://openmodelica.org/" },
  };
  const spec = P[id];
  if (!spec) {
    root.textContent = "Unknown connector.";
    return;
  }
  document.title = spec.name + " — path planning demo";
  root.className = "theme-" + id;

  const ribbon = spec.ribbon.map((label, i) => `<span class="${i === 0 ? "on" : ""}">${label}</span>`).join("");
  const tools = spec.tools.map((label) => `<button type="button" class="cx-tool">${label}</button>`).join("");
  const props = spec.props.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
  root.innerHTML = `
    <div class="cx-map">
      <a href="../../">← Research to Simulation</a>
      <span>Mapped to the path-planning paper. This is a look-alike, not ${spec.name}.</span>
      <a href="${spec.url}" target="_blank" rel="noopener">Official site</a>
    </div>
    <header class="cx-top"><div class="cx-logo">${spec.name}</div><div class="cx-file">${spec.file}</div></header>
    <nav class="cx-ribbon">${ribbon}</nav>
    <div class="cx-body">
      <aside class="cx-side"><h1>${id === "matlab" ? "Library" : "Browser"}</h1>${tools}</aside>
      <div class="cx-stage">
        <canvas id="cx-canvas"></canvas>
        <div class="cx-overlay" id="cx-overlay">
          <div>Not started. The grid, start, goal, and obstacles come from the uploaded path-planning demo.</div>
          <button type="button" id="cx-run">Run preview</button>
        </div>
      </div>
      <aside class="cx-props"><h1>Properties</h1><dl>${props}</dl></aside>
    </div>
    <footer class="cx-status" id="cx-status">${spec.status}</footer>`;

  const canvas = document.getElementById("cx-canvas");
  const ctx = canvas.getContext("2d");
  let shown = 0;
  const dark = ["autocad", "gazebo", "webots", "unity", "unreal", "blender", "mujoco", "isaac"].includes(id);

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.max(320, rect.width);
    canvas.height = Math.max(240, rect.height);
    draw();
  }
  function cellRect() {
    const pad = 28;
    const size = Math.min((canvas.width - pad * 2) / COLS, (canvas.height - pad * 2) / ROWS);
    const ox = (canvas.width - size * COLS) / 2;
    const oy = (canvas.height - size * ROWS) / 2;
    return { size, ox, oy };
  }
  function draw() {
    const { size, ox, oy } = cellRect();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = dark ? "#121212" : "#f7f9fc";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const blocked = new Set(BLOCKS.map((p) => p.join(",")));
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const key = x + "," + y;
        ctx.fillStyle = blocked.has(key) ? (dark ? "#5c4033" : "#c4b5a0") : (dark ? "#1c1c1c" : "#ffffff");
        ctx.strokeStyle = dark ? "#333" : "#d5deea";
        ctx.fillRect(ox + x * size, oy + y * size, size - 1, size - 1);
        ctx.strokeRect(ox + x * size + 0.5, oy + y * size + 0.5, size - 1, size - 1);
      }
    }
    ctx.strokeStyle = id === "matlab" ? "#0076a8" : (dark ? "#69c" : "#1473e6");
    ctx.lineWidth = Math.max(2, size * 0.18);
    ctx.beginPath();
    PATH.slice(0, shown).forEach((p, i) => {
      const cx = ox + p[0] * size + size / 2;
      const cy = oy + p[1] * size + size / 2;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
    function mark(p, color, letter) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(ox + p[0] * size + size / 2, oy + p[1] * size + size / 2, size * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.font = "700 " + Math.max(10, size * 0.35) + "px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(letter, ox + p[0] * size + size / 2, oy + p[1] * size + size / 2 + 0.5);
    }
    mark(START, "#3dd68c", "S");
    mark(GOAL, "#f5c451", "G");
  }

  document.getElementById("cx-run").onclick = () => {
    document.getElementById("cx-overlay").hidden = true;
    document.getElementById("cx-status").textContent = "Preview running — local path only, not sent to " + spec.name + ".";
    shown = 1;
    const timer = setInterval(() => {
      shown += 1;
      draw();
      if (shown >= PATH.length) clearInterval(timer);
    }, 40);
  };
  window.addEventListener("resize", resize);
  resize();
})();
