const textArea = document.getElementById("text-area");
const analyzeBtn = document.getElementById("analyze-btn");
const clearBtn = document.getElementById("clear-btn");
const resultDiv = document.querySelector(".result");
const percentageP = document.getElementById("percent");
const listReasons = document.getElementById("list-reasons");
const percentageBar = document.getElementById("percent-bar")
const detailsGroup = document.getElementById("details-group")
const viewReason = document.getElementById("view-reason")
const patterns = [
    { text: ", and", reason: "Use of ', and'" , score: 2 },
    { text: ", but", reason: "Use of ', but'" , score: 2 },
    { text: ", so", reason: "Use of ', so'" , score: 2 },
];

function countOccurrences(text, pattern) {
    return text.split(pattern).length - 1;
}

function analyzeText(text) {
    let score = 0;
    let flaggedTexts = [];
    let reasons = [];

    
    patterns.forEach(p => {
    const regex = new RegExp(`${p.text}\\s+\\w+(?=[.,!?]|$)`, "g");
    const matches = text.match(regex);
    if (matches) {
        matches.forEach(m => {
            score += p.score;
            reasons.push(`${p.reason} followed by just a word`);
            flaggedTexts.push({ phrase: m.trim(), count: 1 });
        });
    }
});
    const sentences = text.split(/[.!?]/).map(s => s.trim()).filter(Boolean);
    sentences.forEach(s => {
        if (s.length > 250) {
            score += 3;
            reasons.push("Long sentence detected (>250 chars)");
            flaggedTexts.push({ phrase: s, count: 1 });
        }
    });
    return { score, flaggedTexts, reasons };
}
function highlightTextInPlace(text, flaggedTexts) {
    let highlighted = text;

    flaggedTexts.forEach(f => {
        const regex = new RegExp(f.phrase.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), "g");
        highlighted = highlighted.replace(regex, `<span class="suspected">${f.phrase}</span>`);
    });

    return highlighted;
}
function calculateProbability(score) {
    let prob = Math.min(95, Math.max(0, score * 3));
    return prob;
}

analyzeBtn.addEventListener("click", () => {
    const text = textArea.value.trim();
    if (!text) return alert("Please enter some text!");

    const analysis = analyzeText(text);
    resultDiv.innerHTML = highlightTextInPlace(text, analysis.flaggedTexts);


    listReasons.innerHTML = "";
    analysis.reasons.forEach(r => {
        const li = document.createElement("li");
        li.textContent = r;
        listReasons.appendChild(li);
    });

    percentageP.textContent = `${calculateProbability(analysis.score)}%`;
    percentageBar.style.width = `${calculateProbability(analysis.score)}%`;
    let cent = calculateProbability(analysis.score)
    detailsGroup.addEventListener("click", () =>{
         if (cent>=0){
        viewReason.style.display = "inline"
    }
    else{
        alert('No Error found, No Analysis')
        return;
    }
    })
});

clearBtn.addEventListener("click", () => {
    textArea.value = "";
    resultDiv.innerHTML = "";
    listReasons.innerHTML = "";
    percentageP.textContent = "0%";
    percentageBar.style.width = "0"
    viewReason.style.display = "none"
});