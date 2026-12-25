import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AudioLines,
  CloudRain,
  Waves,
  Trees,
  Flame,
  Wind,
  Droplets,
  CloudLightning,
  MoonStar,
  Heart,
  Timer,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  RotateCcw,
  Plus,
  Check,
  X,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { landscape } from "./landscape";
import { play } from "./audio";

const sounds = [
  ["Chuva suave", CloudRain, "#96c5ff"],
  ["Ondas do mar", Waves, "#73d9da"],
  ["Floresta", Trees, "#9adeac"],
  ["Fogueira", Flame, "#ffa37b"],
  ["Vento", Wind, "#c3b1ff"],
  ["Riacho", Droplets, "#82cfea"],
  ["Trovão", CloudLightning, "#e2aaf4"],
  ["Noite", MoonStar, "#a5aaff"],
];
const presets = [
  ["Fim de tarde", [65, 0, 45, 30, 0, 0, 0, 0]],
  ["Brisa do mar", [0, 75, 0, 0, 35, 0, 0, 0]],
  ["Vale tranquilo", [0, 0, 60, 0, 20, 65, 0, 0]],
  ["Noite de chuva", [70, 0, 0, 0, 0, 0, 40, 25]],
];
function Slider({ label, value, set }) {
  return (
    <input
      aria-label={label}
      type="range"
      min="0"
      max="100"
      value={value}
      style={{ "--level": value + "%" }}
      onChange={(e) => set(+e.target.value)}
    />
  );
}
function Modal({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button aria-label="Fechar" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  );
}
function App() {
  const [scene, setScene] = useState(0);
  const [levels, setLevels] = useState(presets[0][1]);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(75);
  const [modal, show] = useState("");
  const [end, setEnd] = useState(0);
  const [now, tick] = useState(Date.now);
  const [error, warn] = useState("");
  const [favorites, save] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("soma:v1")) || [];
    } catch {
      return [];
    }
  });
  const canvas = useRef(null);
  const previous = useRef(Array(8).fill(50));
  const unmuted = useRef(75);
  const current = favorites.find(
    (f) => f.scene === scene && f.levels.join() === levels.join(),
  );
  const count = levels.filter(Boolean).length;
  const custom = levels.join() !== presets[scene][1].join();
  const name = current?.name || presets[scene][0];
  useEffect(() => landscape(canvas.current, scene), [scene]);
  useEffect(() => {
    play(levels, volume, playing);
  }, [levels, volume, playing]);
  useEffect(() => {
    if (!end) return;
    const timer = setInterval(() => {
      tick(Date.now());
      if (Date.now() >= end) {
        setPlaying(false);
        setEnd(0);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [end]);
  function updateFavorites(list) {
    save(list);
    try {
      localStorage.setItem("soma:v1", JSON.stringify(list));
    } catch {
      warn("Favoritos disponíveis apenas nesta sessão.");
    }
  }
  function remove(item) {
    updateFavorites(favorites.filter((f) => f !== item));
  }
  function load(index, values = presets[index][1]) {
    setScene(index);
    setLevels(values);
    show("");
  }
  function change(i, v) {
    if (levels[i]) previous.current[i] = levels[i];
    const next = levels.with(i, v);
    setLevels(next);
    if (!next.some(Boolean)) setPlaying(false);
  }
  function shuffle() {
    const ids = sounds.map((_, i) => i);
    const values = ids.map(() => 0);
    for (let i = 0; i < 3; i++) {
      const [id] = ids.splice(Math.floor(Math.random() * ids.length), 1);
      values[id] = 25 + Math.floor(Math.random() * 56);
    }
    setLevels(values);
  }
  const seconds = Math.max(0, Math.ceil((end - now) / 1000));
  const clock = [Math.floor(seconds / 60), seconds % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
  return (
    <>
      <header className="top">
        <strong>
          <img src="./soma.svg" alt="" />
          soma
        </strong>
        <nav>
          <button
            className="selected"
            onClick={() =>
              document
                .querySelector("main")
                .scrollIntoView({ behavior: "smooth" })
            }
          >
            <SlidersHorizontal />
            Mixer
          </button>
          <button onClick={() => show("Favoritos")}>
            <Heart />
            Favoritos
          </button>
        </nav>
        <div className="master">
          <button
            aria-label={volume ? "Silenciar" : "Ativar som"}
            onClick={() => {
              if (volume) unmuted.current = volume;
              setVolume(volume ? 0 : unmuted.current);
            }}
          >
            {volume ? <Volume2 /> : <VolumeX />}
          </button>
          <Slider label="Volume geral" value={volume} set={setVolume} />
        </div>
        <button
          className={end ? "timer running" : "timer"}
          onClick={() => show("Temporizador")}
        >
          <Timer />
          {end ? clock : "Temporizador"}
        </button>
      </header>
      <main>
        <section className={"hero scene" + scene}>
          <canvas ref={canvas} aria-hidden="true" />
          <div className="info">
            <div className="eyebrow">
              <AudioLines />
              {custom ? "Mix personalizado" : "Ambiente em destaque"}
            </div>
            <h1>{name}</h1>
            <p>
              {count
                ? sounds
                    .filter((_, i) => levels[i])
                    .map(([s]) => s)
                    .join("  •  ")
                : "Adicione um som para começar"}
            </p>
            <div className="controls">
              <button
                className="primary"
                disabled={!count}
                onClick={() => setPlaying(!playing)}
              >
                {playing ? <Pause /> : <Play />}
                {playing ? "Pausar" : "Reproduzir"}
              </button>
              <button
                className="circle"
                disabled={!count}
                aria-label={
                  current ? "Remover dos favoritos" : "Salvar nos favoritos"
                }
                onClick={() =>
                  current ? remove(current) : show("Salvar nos favoritos")
                }
              >
                <Heart fill={current ? "#ffb28e" : "none"} />
              </button>
            </div>
          </div>
          <div className="switch">
            {presets.map(([title], i) => (
              <button
                key={title}
                aria-label={title}
                aria-pressed={scene === i}
                onClick={() => load(i)}
              />
            ))}
            <button
              className="circle"
              aria-label="Anterior"
              onClick={() => load((scene + 3) % 4)}
            >
              <ChevronLeft />
            </button>
            <button
              className="circle"
              aria-label="Próximo"
              onClick={() => load((scene + 1) % 4)}
            >
              <ChevronRight />
            </button>
          </div>
        </section>
        <header className="heading">
          <h2>Mixer de sons</h2>
          <button onClick={shuffle}>
            <Shuffle />
            Aleatório
          </button>
          <button onClick={() => load(scene)}>
            <RotateCcw />
            Restaurar
          </button>
        </header>
        <div className="grid">
          {sounds.map(([title, Icon, color], i) => {
            const v = levels[i];
            return (
              <article
                key={title}
                className={v ? "active" : ""}
                style={{ "--accent": color }}
              >
                <button
                  aria-pressed={!!v}
                  onClick={() => change(i, v ? 0 : previous.current[i])}
                >
                  <Icon size={33} strokeWidth={1.65} />
                  <b>{title}</b>
                  <span>{v ? <Check /> : <Plus />}</span>
                </button>
                <div>
                  <Slider
                    label={title}
                    value={v}
                    set={(value) => change(i, value)}
                  />
                  <small>{v}%</small>
                </div>
              </article>
            );
          })}
        </div>
        {error && <p role="alert">{error}</p>}
      </main>
      {modal && (
        <Modal title={modal} close={() => show("")}>
          {modal === "Temporizador" ? (
            <>
              <p>
                {end
                  ? "A reprodução vai parar em " + clock + "."
                  : "Escolha quando a reprodução deve parar."}
              </p>
              {[15, 30, 45, 60].map((m) => (
                <button
                  className="row"
                  key={m}
                  disabled={!count}
                  onClick={() => {
                    tick(Date.now());
                    setEnd(Date.now() + 60000 * m);
                    setPlaying(true);
                    show("");
                  }}
                >
                  {m} minutos
                </button>
              ))}
              {!count && <p>Adicione um som para iniciar.</p>}
              {!!end && (
                <button
                  className="row"
                  onClick={() => {
                    setEnd(0);
                    show("");
                  }}
                >
                  Cancelar temporizador
                </button>
              )}
            </>
          ) : modal === "Favoritos" ? (
            <>
              {!favorites.length && (
                <p>
                  Use o coração ao lado do botão de reprodução para salvar seu
                  primeiro mix neste navegador.
                </p>
              )}
              {favorites.map((f, i) => (
                <div className="row" key={i}>
                  <button onClick={() => load(f.scene, f.levels)}>
                    {f.name}
                  </button>
                  <button
                    aria-label={"Excluir " + f.name}
                    onClick={() => remove(f)}
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateFavorites([
                  ...favorites,
                  { scene, levels, name: e.target.mix.value.trim() || name },
                ]);
                show("");
              }}
            >
              <label>
                Nome do mix
                <input
                  name="mix"
                  maxLength="22"
                  defaultValue={
                    custom ? "Meu mix " + (favorites.length + 1) : name
                  }
                />
              </label>
              <button className="primary">Salvar mix</button>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
