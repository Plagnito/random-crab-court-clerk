(() => {
  "use strict";

  const cases = [
    { title: "A tide-marked lantern shell", story: "A fisher says it was borrowed for one moonless supper, but it still glows from inside the evidence drawer.", marks: ["borrowed", "glowing"], answer: "return", note: "Borrowed things go back, even if they are showing off." },
    { title: "One energetic sea cucumber", story: "It has rolled out of its assigned rock pool three times this morning and is currently aiming for the public fountain.", marks: ["drifting", "wet"], answer: "tether", note: "A roaming resident needs a tether before it finds a worse idea." },
    { title: "The humming bottle", story: "No one remembers seeing it arrive. It hums in the key of low tide whenever somebody asks where it came from.", marks: ["unknown", "humming"], answer: "quarantine", note: "Unknown origin outranks every other concern." },
    { title: "A borrowed eel in a hurry", story: "The eel belongs to a lighthouse keeper, and is making determined progress toward the tram tracks.", marks: ["borrowed", "drifting"], answer: "tether", note: "First tether the drifting eel. Returning it comes after it stops escaping." },
    { title: "The pearl with no witness", story: "A very fine pearl appeared in the tea urn. It carries no name, no receipt, and a faint smell of thunder.", marks: ["unknown", "valuable"], answer: "quarantine", note: "Its value does not establish an origin. Salt glass, please." },
    { title: "The borrowed weather vane", story: "The harbourmaster lent it to a neighbour. It has now detached itself and is sailing briskly over the roofs.", marks: ["borrowed", "drifting"], answer: "tether", note: "Stop the flight first; borrowed law can wait one sensible minute." },
    { title: "A suspiciously polite crab", story: "It is wearing a tiny waistcoat, accepts biscuits, and will not disclose which beach sent it.", marks: ["unknown", "well-dressed"], answer: "quarantine", note: "A waistcoat is not jurisdictional evidence." },
    { title: "The library's tide clock", story: "The clock was borrowed by the reading room and is sitting quietly beside a stack of damp atlases.", marks: ["borrowed", "quiet"], answer: "return", note: "A quiet borrowed clock is still a borrowed clock." }
  ];

  const $ = (selector) => document.querySelector(selector);
  const ui = {
    caseNumber: $("#caseNumber"), status: $("#caseStatus"), title: $("#caseTitle"), story: $("#caseStory"), marks: $("#evidenceMarks"), note: $("#clerkNote"),
    correct: $("#correctCount"), mistakes: $("#mistakeCount"), dots: $("#caseDots"), judgeNote: $("#judgeNote"), record: $("#recordState"), buttons: [...document.querySelectorAll(".ruling")],
    dialog: $("#resultDialog"), resultTitle: $("#resultTitle"), resultCopy: $("#resultCopy"), finalCorrect: $("#finalCorrect"), finalMistakes: $("#finalMistakes"), newSession: $("#newSessionButton"), sessionStamp: $("#sessionStamp")
  };

  let queue = [];
  let index = 0;
  let correct = 0;
  let mistakes = 0;
  let locked = false;

  const titleCase = (value) => value.replace(/\b\w/g, (letter) => letter.toUpperCase());
  const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

  function render() {
    const item = queue[index];
    ui.caseNumber.textContent = `${String(index + 1).padStart(2, "0")} / ${String(queue.length).padStart(2, "0")}`;
    ui.title.textContent = item.title;
    ui.story.textContent = item.story;
    ui.marks.innerHTML = item.marks.map((mark) => `<span class="mark-chip ${mark}">${titleCase(mark)}</span>`).join("");
    ui.status.textContent = "AWAITING YOUR STAMP";
    ui.note.textContent = "Review the evidence marks, then press your stamp.";
    ui.note.className = "clerk-note";
    ui.correct.textContent = String(correct).padStart(2, "0");
    ui.mistakes.textContent = String(mistakes).padStart(2, "0");
    ui.judgeNote.textContent = "“Do not confuse a borrowed thing with a mysterious thing. The sea notices.”";
    ui.buttons.forEach((button) => { button.disabled = false; button.classList.remove("correct", "incorrect"); });
    ui.dots.innerHTML = queue.map((_, dotIndex) => `<span class="${dotIndex < index ? "done" : dotIndex === index ? "current" : ""}"></span>`).join("");
  }

  function choose(ruling, button) {
    if (locked) return;
    const item = queue[index];
    if (ruling !== item.answer) {
      mistakes += 1;
      button.classList.add("incorrect");
      ui.note.textContent = "Clerk correction: read the Tide Code in order. The earlier law wins.";
      ui.note.className = "clerk-note error";
      ui.mistakes.textContent = String(mistakes).padStart(2, "0");
      ui.judgeNote.textContent = "“The code is a ladder, not a buffet.”";
      window.setTimeout(() => button.classList.remove("incorrect"), 380);
      return;
    }
    locked = true;
    correct += 1;
    button.classList.add("correct");
    ui.buttons.forEach((candidate) => { candidate.disabled = true; });
    ui.status.textContent = "RULING ENTERED";
    ui.note.textContent = item.note;
    ui.note.className = "clerk-note success";
    ui.judgeNote.textContent = `“${item.note}”`;
    ui.correct.textContent = String(correct).padStart(2, "0");
    ui.dots.innerHTML = queue.map((_, dotIndex) => `<span class="${dotIndex <= index ? "done" : ""}"></span>`).join("");
    window.setTimeout(() => {
      index += 1;
      locked = false;
      if (index === queue.length) finish(); else render();
    }, 900);
  }

  function finish() {
    const flawless = mistakes === 0;
    ui.record.textContent = "ADJOURNED";
    ui.resultTitle.innerHTML = flawless ? "A flawless <em>tide record.</em>" : "The court is <em>satisfied.</em>";
    ui.resultCopy.textContent = flawless ? "The court accepts your handwriting and nobody has been pinched." : "A few corrections, but every case found a sensible shore.";
    ui.finalCorrect.textContent = `${correct} / ${queue.length}`;
    ui.finalMistakes.textContent = mistakes;
    ui.dialog.hidden = false;
    ui.newSession.focus();
  }

  function start() {
    queue = shuffle(cases);
    index = 0; correct = 0; mistakes = 0; locked = false;
    ui.record.textContent = "IN PROGRESS";
    ui.sessionStamp.textContent = ["08:40", "10:15", "13:20", "16:05"][Math.floor(Math.random() * 4)];
    render();
  }

  ui.buttons.forEach((button) => button.addEventListener("click", () => choose(button.dataset.ruling, button)));
  ui.newSession.addEventListener("click", () => { ui.dialog.hidden = true; start(); });
  start();
})();
