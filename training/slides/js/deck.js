(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("particles");
  const ctx = canvas.getContext("2d");
  let particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawn() {
    const count = Math.min(48, Math.floor(window.innerWidth / 28));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
      a: Math.random() * 0.45 + 0.15,
    }));
  }

  function tick() {
    if (reduce) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.beginPath();
      ctx.fillStyle = "rgba(125, 211, 252," + p.a + ")";
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(tick);
  }

  resize();
  spawn();
  window.addEventListener("resize", () => {
    resize();
    spawn();
  });
  if (!reduce) tick();

  let gateTween = null;
  let coverTween = null;

  function countTo(node, value) {
    if (!node) return;
    if (reduce || typeof gsap === "undefined") {
      node.textContent = String(value);
      return;
    }
    const state = { n: Number(node.textContent) || 0 };
    gsap.to(state, {
      n: value,
      duration: 0.55,
      ease: "power2.out",
      onUpdate: () => {
        node.textContent = String(Math.round(state.n));
      },
    });
  }

  function setStock(mode) {
    const demo = document.getElementById("stock-demo");
    if (!demo) return;
    const enough = mode === "enough";
    demo.classList.toggle("is-short", !enough);
    demo.classList.toggle("is-pass", enough);
    demo.querySelector('[data-stock="short"]').classList.toggle("is-active", !enough);
    demo.querySelector('[data-stock="enough"]').classList.toggle("is-active", enough);
    countTo(demo.querySelector('[data-count="need"]'), 100);
    countTo(demo.querySelector('[data-count="have"]'), enough ? 100 : 80);
    countTo(demo.querySelector('[data-count="short"]'), enough ? 0 : 20);
    demo.querySelector("[data-alert]").textContent = enough
      ? "PASS · สต็อกพอ บันทึกแผนได้"
      : "สต็อกไม่พอ · บันทึกแผนไม่ได้";
    demo.querySelector("[data-bar]").style.width = enough ? "100%" : "80%";
  }

  function playLotDemo() {
    const demo = document.getElementById("lot-demo");
    if (!demo) return;
    const select = demo.querySelector("[data-lot-select]");
    const ok = demo.querySelector("[data-lot-ok]");
    const state = demo.querySelector("[data-lot-state]");
    demo.classList.remove("is-ready");
    select.classList.remove("is-picked");
    ok.classList.remove("is-pressed");
    select.textContent = "ยังไม่เลือก Lot";
    state.textContent = "ยังไม่กดตกลง";
    const finish = () => {
      select.textContent = "Lot สาธิต";
      select.classList.add("is-picked");
      ok.classList.add("is-pressed");
      demo.classList.add("is-ready");
      state.textContent = "เลือก Lot และกดตกลงแล้ว";
    };
    if (reduce || typeof gsap === "undefined") {
      finish();
      return;
    }
    gsap.timeline()
      .to(select, { duration: 0.01 })
      .add(() => {
        select.textContent = "Lot สาธิต";
        select.classList.add("is-picked");
      }, 0.35)
      .add(() => ok.classList.add("is-pressed"), 0.9)
      .add(finish, 1.25);
  }

  function playPdfDemo() {
    const demo = document.getElementById("pdf-demo");
    if (!demo) return;
    const file = demo.querySelector("[data-pdf-file]");
    const state = demo.querySelector("[data-pdf-state]");
    demo.classList.remove("is-ready");
    file.textContent = "ต้องแนบไฟล์ PDF";
    state.textContent = "ยังไม่แนบ PDF · บันทึกไม่ได้";
    const finish = () => {
      demo.classList.add("is-ready");
      file.textContent = "แนบไฟล์ PDF แล้ว";
      state.textContent = "มีไฟล์ PDF · เงื่อนไขการแนบครบ";
    };
    if (reduce || typeof gsap === "undefined") {
      finish();
      return;
    }
    gsap.delayedCall(1.1, finish);
  }

  function resetGateSlide(slide) {
    const movers = slide.querySelectorAll(".gate-card, .gate-panel");
    movers.forEach((node) => node.classList.remove("is-lit"));
    if (typeof gsap !== "undefined") gsap.set(movers, { clearProps: "opacity,transform" });
    slide.querySelectorAll(".gate-status").forEach((node) => {
      node.textContent = "LOCKED";
    });
    slide.querySelectorAll(".qc-step").forEach((node) => node.classList.remove("is-on"));
  }

  function animateGates(slide) {
    if (!slide || !slide.classList.contains("gate-slide")) return;
    if (gateTween) gateTween.kill();
    resetGateSlide(slide);
    const cards = slide.querySelectorAll(".gate-card");
    const panels = slide.querySelectorAll(".gate-panel");
    if (reduce || typeof gsap === "undefined") {
      cards.forEach((card) => {
        card.classList.add("is-lit");
        const status = card.querySelector(".gate-status");
        if (status) status.textContent = "ห้ามข้าม";
      });
      panels.forEach((panel) => panel.classList.add("is-lit"));
      slide.querySelectorAll(".qc-step").forEach((node) => node.classList.add("is-on"));
      if (slide.id === "gates-material") setStock("short");
      if (slide.id === "gates-production") {
        playLotDemo();
        playPdfDemo();
      }
      return;
    }
    gateTween = gsap.timeline();
    cards.forEach((card, index) => {
      gateTween.add(() => {
        card.classList.add("is-lit");
        const status = card.querySelector(".gate-status");
        if (status) status.textContent = "ห้ามข้าม";
      }, index * 0.38);
      gateTween.fromTo(card, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.34, ease: "power2.out" }, index * 0.38);
    });
    panels.forEach((panel, index) => {
      gateTween.add(() => panel.classList.add("is-lit"), 0.12 + index * 0.28);
      gateTween.fromTo(panel, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.36, ease: "power2.out" }, 0.12 + index * 0.28);
    });
    if (slide.id === "gates-material") {
      const steps = slide.querySelectorAll(".qc-step");
      steps.forEach((step, index) => {
        gateTween.add(() => step.classList.add("is-on"), 1.15 + index * 0.45);
      });
      gateTween.add(() => setStock("short"), 0.4);
    }
    if (slide.id === "gates-production") {
      gateTween.add(() => playLotDemo(), 0.7);
      gateTween.add(() => playPdfDemo(), 1.1);
    }
  }

  function animateCover(slide) {
    if (coverTween) {
      coverTween.kill();
      coverTween = null;
    }
    const cover = document.querySelector("section.cover-slide");
    if (cover && (!slide || !slide.classList.contains("cover-slide"))) {
      cover.classList.remove("is-animating");
      if (typeof gsap !== "undefined") {
        gsap.set(cover.querySelectorAll(".cover-stage, .cover-logo, .kicker, h1, .cover-sub, .cover-support, .cover-sweep"), { clearProps: "opacity,transform,filter" });
      }
    }
    if (!slide || !slide.classList.contains("cover-slide")) return;
    const stage = slide.querySelector(".cover-stage");
    const depth = slide.querySelector(".cover-depth");
    const sweep = slide.querySelector(".cover-sweep");
    const logo = slide.querySelector(".cover-logo");
    const kicker = slide.querySelector(".kicker");
    const title = slide.querySelector("h1");
    const sub = slide.querySelector(".cover-sub");
    const support = slide.querySelectorAll(".cover-support");
    if (reduce || typeof gsap === "undefined") {
      slide.classList.remove("is-animating");
      return;
    }
    slide.classList.add("is-animating");
    gsap.set(stage, { opacity: 0, scale: 1.08, transformOrigin: "50% 50%" });
    gsap.set(depth, { x: 0, y: 0 });
    gsap.set([logo, kicker, title, sub], { opacity: 0 });
    gsap.set(support, { opacity: 0, y: 18 });
    gsap.set(sweep, { xPercent: -140, opacity: 0 });
    coverTween = gsap.timeline({
      onComplete: () => slide.classList.remove("is-animating"),
    });
    coverTween.to(stage, { opacity: 1, scale: 1, duration: 1, ease: "power2.out" }, 0);
    coverTween.fromTo(
      logo,
      { opacity: 0, scale: 0.88, filter: "drop-shadow(0 0 0 rgba(34, 211, 238, 0))" },
      { opacity: 1, scale: 1, filter: "drop-shadow(0 0 22px rgba(34, 211, 238, 0.55))", duration: 0.9, ease: "power2.out" },
      1
    );
    coverTween.fromTo(kicker, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, 2);
    coverTween.fromTo(title, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out" }, 2.35);
    coverTween.fromTo(sub, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 4);
    coverTween.fromTo(support, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.14, ease: "power2.out" }, 5);
    coverTween.fromTo(sweep, { xPercent: -140, opacity: 0 }, { xPercent: 160, opacity: 0.85, duration: 1.5, ease: "power1.inOut" }, 5.2);
    coverTween.to(sweep, { opacity: 0, duration: 0.3 }, 6.6);
  }

  function animateSlide(slide) {
    animateGates(slide);
    animateCover(slide);
    if (!slide || slide.classList.contains("cover-slide") || reduce || typeof gsap === "undefined") return;
    const bits = slide.querySelectorAll(".rise");
    if (!bits.length) return;
    gsap.fromTo(
      bits,
      { y: slide.classList.contains("chapter-slide") ? 28 : 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: slide.classList.contains("chapter-slide") ? 0.7 : 0.42,
        stagger: 0.06,
        ease: "power2.out",
        overwrite: true,
      }
    );
    if (slide.classList.contains("chapter-slide")) {
      gsap.fromTo(
        slide.querySelector(".chapter-no"),
        { scale: 1.12, filter: "blur(6px)" },
        { scale: 1, filter: "blur(0px)", duration: 0.8, ease: "power3.out" }
      );
    }
    const lines = slide.querySelectorAll(".flow-line");
    const nodes = slide.querySelectorAll(".flow-node");
    if (lines.length) {
      lines.forEach((line) => {
        const len = line.getTotalLength();
        gsap.fromTo(line, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.8, ease: "power1.inOut" });
      });
      gsap.fromTo(nodes, { opacity: 0.25, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.08, transformOrigin: "50% 50%" });
    }
  }

  Reveal.initialize({
    width: 1280,
    height: 720,
    margin: 0.04,
    minScale: 0.2,
    maxScale: 1.5,
    center: false,
    hash: true,
    transition: "fade",
    transitionSpeed: "default",
    backgroundTransition: "none",
    controls: true,
    progress: true,
    slideNumber: "c/t",
    overview: true,
    help: true,
  }).then(() => {
    animateSlide(Reveal.getCurrentSlide());
    Reveal.on("slidechanged", (event) => animateSlide(event.currentSlide));
  });

  document.addEventListener("click", (event) => {
    const stock = event.target.closest("[data-stock]");
    if (stock) {
      event.preventDefault();
      setStock(stock.getAttribute("data-stock"));
    }
    if (event.target.closest("[data-lot-play]")) playLotDemo();
    const lotSelect = event.target.closest("[data-lot-select]");
    if (lotSelect) {
      lotSelect.textContent = "Lot สาธิต";
      lotSelect.classList.add("is-picked");
      const demo = document.getElementById("lot-demo");
      demo.classList.remove("is-ready");
      demo.querySelector("[data-lot-ok]").classList.remove("is-pressed");
      demo.querySelector("[data-lot-state]").textContent = "เลือก Lot แล้ว · ยังไม่กดตกลง";
    }
    const lotOk = event.target.closest("[data-lot-ok]");
    if (lotOk) {
      const demo = document.getElementById("lot-demo");
      const select = demo.querySelector("[data-lot-select]");
      if (!select.classList.contains("is-picked")) {
        demo.querySelector("[data-lot-state]").textContent = "ต้องเลือก Lot ก่อน แล้วกดตกลง";
        return;
      }
      lotOk.classList.add("is-pressed");
      demo.classList.add("is-ready");
      demo.querySelector("[data-lot-state]").textContent = "เลือก Lot และกดตกลงแล้ว";
    }
  });

  document.addEventListener("mousemove", (event) => {
    if (reduce) return;
    const slide = document.querySelector("section.cover-slide.present");
    if (!slide) return;
    const depth = slide.querySelector(".cover-depth");
    if (!depth) return;
    const x = (event.clientX / window.innerWidth - 0.5) * 16;
    const y = (event.clientY / window.innerHeight - 0.5) * 10;
    depth.style.transform = "translate3d(" + x + "px, " + y + "px, 0)";
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "f" && event.key !== "F") return;
    if (event.target && /input|textarea|select/i.test(event.target.tagName)) return;
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });
})();
