"use strict";

const tabs = document.getElementById("tabs");
const lab = document.getElementById("lab");
const language = document.getElementById("language");
let tamil = false;
const stations = {
    gel: ["Gel Electrophoresis", "ஜெல் மின்னாற்பிரித்தல்"],
    pcr: ["PCR Result Interpretation", "PCR முடிவுகளை விளக்குதல்"],
    models: ["Transgenic Animal Models", "மரபணு மாற்றப்பட்ட விலங்கு மாதிரிகள்"],
    applications: ["Applications of Transgenesis", "மரபணு மாற்றத்தின் பயன்பாடுகள்"]
};
const lessons = {
    gel: "gel_electrophoresis.html",
    pcr: "pcr_principle_types_applications.html",
    models: "transgenic_animal_technology.html",
    applications: "atlas3_transgenic_medical.html"
};
const gel = {progress: 65, pores: "wide", polarity: "normal"};
const activity = {pcr: 0, models: 0, applications: 0};
const responses = {};
const t = (english, tamilText) => tamil ? tamilText : english;
const local = pair => t(...pair);

const cases = {
    pcr: [
        {
            name: ["A valid run", "செல்லுபடியாகும் முடிவு"],
            observation: ["The positive control and the unknown show the expected band. The no-template control is blank.", "நேர்மறைக் கட்டுப்பாட்டிலும் தெரியாத மாதிரியிலும் எதிர்பார்த்த பட்டை உள்ளது. வார்ப்புரு இல்லாத கட்டுப்பாட்டில் பட்டை இல்லை."],
            lanes: [true, false, true],
            options: [
                ["The result supports detection of the target in the unknown.", "தெரியாத மாதிரியில் இலக்கு இருப்பதை இம்முடிவு ஆதரிக்கிறது."],
                ["The run is invalid because the negative control is blank.", "எதிர்மறைக் கட்டுப்பாட்டில் பட்டை இல்லாததால் இம்முடிவு செல்லாது."],
                ["Band size alone establishes the full DNA sequence.", "பட்டையின் அளவு மட்டுமே முழு DNA வரிசையை உறுதிப்படுத்துகிறது."]
            ],
            correct: 0,
            reason: ["The controls behaved as expected. The matching band supports target detection. Band size alone gives limited evidence about identity.", "கட்டுப்பாடுகள் எதிர்பார்த்தபடி அமைந்துள்ளன. பொருந்தும் பட்டை இலக்கு இருப்பதை ஆதரிக்கிறது. பட்டை அளவு மட்டும் அதன் அடையாளத்திற்கான வரம்புடைய சான்று."]
        },
        {
            name: ["A band in the no-template control", "வார்ப்புரு இல்லாத கட்டுப்பாட்டில் பட்டை"],
            observation: ["All three sample lanes show an expected-size band, including the no-template control.", "வார்ப்புரு இல்லாத கட்டுப்பாடு உட்பட மூன்று தடங்களிலும் எதிர்பார்த்த அளவுள்ள பட்டை உள்ளது."],
            lanes: [true, true, true],
            options: [
                ["The blank control confirms the unknown result.", "வெற்றுக் கட்டுப்பாடு தெரியாத மாதிரியின் முடிவை உறுதிப்படுத்துகிறது."],
                ["The unknown is inconclusive because the no-template control shows a band.", "வார்ப்புரு இல்லாத கட்டுப்பாட்டில் பட்டை இருப்பதால் தெரியாத மாதிரிக்கு உறுதியான முடிவைத் தர முடியாது."],
                ["The target was certainly absent from the unknown.", "தெரியாத மாதிரியில் இலக்கு நிச்சயமாக இல்லை."]
            ],
            correct: 1,
            reason: ["The unexpected control band is consistent with contamination or another unintended product. The unknown cannot be called from this run.", "கட்டுப்பாட்டில் தோன்றிய எதிர்பாராத பட்டை மாசுபாடு அல்லது எதிர்பாராத விளைபொருளைக் குறிக்கலாம். இவ்வியக்கத்திலிருந்து தெரியாத மாதிரிக்கு முடிவு கூற இயலாது."]
        },
        {
            name: ["A failed positive control", "செயல்படாத நேர்மறைக் கட்டுப்பாடு"],
            observation: ["The positive control has no expected band. The unknown is also blank.", "நேர்மறைக் கட்டுப்பாட்டில் எதிர்பார்த்த பட்டை இல்லை. தெரியாத மாதிரியிலும் பட்டை இல்லை."],
            lanes: [false, false, false],
            options: [
                ["The target is absent from the unknown.", "தெரியாத மாதிரியில் இலக்கு இல்லை."],
                ["The run establishes an exact target concentration.", "இம்முடிவு இலக்கின் துல்லியமான செறிவைத் தருகிறது."],
                ["The result is inconclusive because the positive control failed.", "நேர்மறைக் கட்டுப்பாடு செயல்படாததால் உறுதியான முடிவைத் தர முடியாது."]
            ],
            correct: 2,
            reason: ["A blank positive control leaves the assay performance unconfirmed. A blank unknown is inconclusive under these conditions.", "நேர்மறைக் கட்டுப்பாட்டில் பட்டை இல்லாததால் சோதனை செயல்பட்டது உறுதியாகவில்லை. இச்சூழலில் தெரியாத மாதிரியின் வெற்றுத் தடம் உறுதியான முடிவைத் தராது."]
        }
    ],
    models: [
        {
            name: ["Reporter expression", "அறிவிப்பான் மரபணு வெளிப்பாடு"],
            observation: ["A fictional reporter mouse gives a stronger signal in liver than in muscle. A matched animal without the reporter gives only background signal.", "ஒரு கற்பனை அறிவிப்பான் எலியில் தசையைவிடக் கல்லீரலில் வலுவான ஒளிச்சைகை கிடைக்கிறது. அறிவிப்பான் இல்லாத ஒப்பீட்டு எலியில் பின்னணிச் சைகை மட்டும் கிடைக்கிறது."],
            table: [["Liver", "கல்லீரல்", "80", "5"], ["Muscle", "தசை", "12", "5"]],
            options: [
                ["The reporter signal is stronger in liver under the observed conditions.", "கவனிக்கப்பட்ட சூழலில் கல்லீரலில் அறிவிப்பான் சைகை வலுவாக உள்ளது."],
                ["Only liver cells contain the reporter DNA.", "கல்லீரல் செல்களில் மட்டுமே அறிவிப்பான் DNA உள்ளது."],
                ["The signal proves a disease is present.", "இந்தச் சைகை நோய் இருப்பதை உறுதிப்படுத்துகிறது."]
            ],
            correct: 0,
            reason: ["A reporter signal provides evidence of activity in the tissue observed. Its strength alone cannot establish DNA distribution or disease.", "கவனிக்கப்பட்ட திசுவில் மரபணுச் செயல்பாட்டுக்கு அறிவிப்பான் சைகை சான்றளிக்கிறது. அதன் வலிமை மட்டும் DNA பரவலையோ நோய் இருப்பதையோ உறுதிப்படுத்தாது."]
        },
        {
            name: ["A knockout phenotype", "மரபணுச் செயலிழப்பு மாதிரியின் பண்புவெளிப்பாடு"],
            observation: ["In a fictional comparison, animals with an inactive gene move less than a matched group. The two groups overlap.", "ஒரு கற்பனை ஒப்பீட்டில், ஒரு மரபணு செயலிழந்த விலங்குகள் ஒப்பீட்டுக் குழுவைவிடக் குறைவாக இயங்குகின்றன. இரு குழுக்களின் மதிப்புகளிலும் ஓரளவு ஒற்றுமை உள்ளது."],
            options: [
                ["The gene determines every aspect of movement.", "இயக்கத்தின் அனைத்து அம்சங்களையும் அந்த மரபணுவே தீர்மானிக்கிறது."],
                ["The observation supports a contribution of the gene to movement.", "இயக்கத்தில் அந்த மரபணுவுக்குப் பங்கு இருப்பதை இக்கண்காணிப்பு ஆதரிக்கிறது."],
                ["The same difference is proven in humans.", "இதே வேறுபாடு மனிதர்களிலும் நிரூபிக்கப்பட்டுள்ளது."]
            ],
            correct: 1,
            reason: ["The group difference supports a role for the gene in the model. Overlapping outcomes and other influences matter when interpreting the phenotype.", "குழுக்களுக்கு இடையிலான வேறுபாடு, இம்மாதிரியில் மரபணுவின் பங்கை ஆதரிக்கிறது. பண்புவெளிப்பாட்டை விளக்கும்போது மதிப்புகளின் ஒற்றுமையையும் பிற காரணிகளையும் கருத்தில் கொள்ள வேண்டும்."]
        }
    ],
    applications: [
        {
            name: ["Biopharming", "உயிரிமருந்து உற்பத்தி"],
            observation: ["A fictional animal produces a candidate therapeutic protein in milk. The protein has been detected, but its activity and purity have yet to be assessed.", "ஒரு கற்பனை விலங்கின் பாலில் மருத்துவப் பயன்பாட்டுக்குரிய ஒரு புரதம் கண்டறியப்பட்டுள்ளது. அதன் செயல்திறனும் தூய்மையும் இன்னும் மதிப்பிடப்படவில்லை."],
            options: [
                ["Detection is sufficient for clinical use.", "கண்டறிந்தது மட்டுமே மருத்துவப் பயன்பாட்டுக்குப் போதுமானது."],
                ["Activity, identity, purity, and safety still need evidence.", "செயல்திறன், அடையாளம், தூய்மை, பாதுகாப்பு ஆகியவற்றுக்குச் சான்றுகள் தேவை."],
                ["A higher yield always means a safer product.", "அதிக மகசூல் எப்போதும் அதிகப் பாதுகாப்பைக் குறிக்கிறது."]
            ],
            correct: 1,
            reason: ["Biopharming can supply a candidate protein. Product characterisation and safety evidence are required for therapeutic use.", "உயிரிமருந்து உற்பத்தி, பயன்பாட்டுக்குரிய புரதத்தை வழங்கலாம். மருத்துவப் பயன்பாட்டிற்கு அதன் பண்புகளும் பாதுகாப்பும் உறுதிப்படுத்தப்பட வேண்டும்."]
        },
        {
            name: ["Disease modelling", "நோய் ஆய்வுக்கான விலங்கு மாதிரி"],
            observation: ["A fictional animal model reproduces one measurable feature of an inherited disorder. Several other human symptoms are absent.", "ஒரு கற்பனை விலங்கு மாதிரியில் மரபுவழி நோயின் அளவிடக்கூடிய ஒரு பண்பு வெளிப்படுகிறது. மனிதர்களில் காணப்படும் பிற அறிகுறிகள் பல இதில் இல்லை."],
            options: [
                ["The model can address the shared feature, with limits on generalisation.", "பொதுவாகக் காணப்படும் பண்பை இம்மாதிரியில் ஆராயலாம். முடிவுகளைப் பொதுமைப்படுத்துவதற்கு வரம்புகள் உள்ளன."],
                ["The model reproduces all aspects of the human disorder.", "மனித நோயின் அனைத்து அம்சங்களும் இம்மாதிரியில் வெளிப்படுகின்றன."],
                ["The model proves a therapy will work in people.", "ஒரு சிகிச்சை மனிதர்களில் பயனளிக்கும் என்பதை இம்மாதிரியே உறுதிப்படுத்துகிறது."]
            ],
            correct: 0,
            reason: ["A model can be fit for a specific research question. Evidence about the shared feature has a narrower scope than evidence about the full disorder.", "ஒரு குறிப்பிட்ட ஆய்வுக் கேள்விக்கு மாதிரி பொருத்தமாக இருக்கலாம். பொதுவான ஒரு பண்புக்கான சான்றின் வரம்பு, முழு நோய்க்கான சான்றைவிடக் குறுகியது."]
        },
        {
            name: ["Xenotransplantation evidence", "பிற இன உறுப்பு மாற்றத்திற்கான சான்று"],
            observation: ["A fictional donor tissue produces a weaker immune signal in one short laboratory comparison. Long-term function has not been evaluated.", "ஒரு குறுகிய ஆய்வக ஒப்பீட்டில் கற்பனைக் கொடையாளர் திசு குறைந்த நோயெதிர்ப்புச் சைகையைத் தருகிறது. நீண்டகாலச் செயல்பாடு இன்னும் மதிப்பிடப்படவில்லை."],
            options: [
                ["A single immune measurement establishes clinical safety.", "ஒரு நோயெதிர்ப்பு அளவீடு மருத்துவப் பாதுகாப்பை உறுதிப்படுத்துகிறது."],
                ["The result establishes that the tissue will function long term.", "திசு நீண்டகாலம் செயல்படும் என்பதை இம்முடிவு உறுதிப்படுத்துகிறது."],
                ["The result is preliminary evidence about one aspect of immune compatibility.", "நோயெதிர்ப்பு ஏற்புடைமையின் ஓர் அம்சத்திற்கான முதற்கட்டச் சான்று இது."]
            ],
            correct: 2,
            reason: ["The comparison addresses a limited immune outcome. Clinical interpretation would also require evidence of long-term function and safety.", "இந்த ஒப்பீடு ஒரு குறிப்பிட்ட நோயெதிர்ப்பு விளைவை மட்டுமே அளவிடுகிறது. மருத்துவப் பயன்பாட்டை மதிப்பிட நீண்டகாலச் செயல்பாடு மற்றும் பாதுகாப்புக்கான சான்றுகளும் தேவை."]
        }
    ]
};

function station() {
    const name = location.hash.slice(1);
    return Object.hasOwn(stations, name) ? name : "gel";
}

function render() {
    const current = station();
    document.documentElement.lang = tamil ? "ta" : "en";
    document.getElementById("back").textContent = t("Course hub", "பாட முகப்பு");
    document.getElementById("page-title").textContent = t("Animal Biotechnology Virtual Laboratory", "விலங்கு உயிரித் தொழில்நுட்ப மெய்நிகர் ஆய்வகம்");
    language.textContent = t("தமிழ்", "English");
    language.lang = t("ta", "en");
    tabs.setAttribute("aria-label", t("Laboratory stations", "ஆய்வகப் பயிற்சிகள்"));
    tabs.innerHTML = Object.entries(stations).map(([id, label]) =>
        `<a href="#${id}"${id === current ? ' aria-current="page"' : ""}>${local(label)}</a>`
    ).join("");
    if (current === "gel") renderGel();
    else renderCase(current);
}

function lessonLink(key) {
    return `<p class="note"><a href="${lessons[key]}">${t("Open the related syllabus lesson", "தொடர்புடைய பாடத்தைத் திற")}</a></p>`;
}

function renderGel() {
    lab.innerHTML = `
        <h2 id="station-title" tabindex="-1">${local(stations.gel)}</h2>
        <p class="intro">${t("Compare the movement of linear DNA fragments in a schematic gel. Use the ladder to estimate the sizes in the unknown.", "ஒரு மாதிரி ஜெல்லில் நேர்கோட்டு DNA துண்டுகளின் நகர்வை ஒப்பிடுங்கள். தெரியாத மாதிரியிலுள்ள துண்டுகளின் அளவை அறிய அளவுக் குறியீட்டைப் பயன்படுத்துங்கள்.")}</p>
        <div class="layout">
            <div>
                <div class="field"><label for="pores">${t("Gel pore model", "ஜெல் நுண்துளை மாதிரி")}</label><select id="pores">
                    <option value="wide">${t("Larger pores", "பெரிய நுண்துளைகள்")}</option>
                    <option value="narrow">${t("Smaller pores", "சிறிய நுண்துளைகள்")}</option>
                </select></div>
                <div class="field"><label for="polarity">${t("Polarity", "மின்முனை அமைப்பு")}</label><select id="polarity">
                    <option value="normal">${t("Positive electrode below the wells", "குழிகளுக்குக் கீழே நேர்மின்முனை")}</option>
                    <option value="reverse">${t("Positive electrode above the wells", "குழிகளுக்கு மேலே நேர்மின்முனை")}</option>
                </select></div>
                <div class="field"><label for="progress">${t("Simulated progress", "மாதிரி இயக்க முன்னேற்றம்")} <output id="gel-progress" for="progress"></output></label><input id="progress" type="range" min="0" max="100" value="${gel.progress}"></div>
                <button type="button" id="reset-gel">${t("Reset simulation", "உருவகத்தை மீட்டமை")}</button>
                <p class="note">${t("Diagram uses a relative scale for teaching.", "இந்தக் கற்பித்தல் வரைபடம் சார்பு அளவுகோலைப் பயன்படுத்துகிறது.")}</p>
            </div>
            <figure><svg id="gel-diagram" viewBox="0 0 400 290" aria-hidden="true"></svg><figcaption id="gel-observation" aria-live="polite"></figcaption><details id="gel-equivalent"><summary>${t("Band positions as text", "உரைவடிவில் பட்டைகளின் நிலைகள்")}</summary><p id="gel-positions"></p></details></figure>
        </div>
        <h3 class="question">${t("Which fragments are in the unknown lane?", "தெரியாத மாதிரியின் தடத்தில் உள்ள DNA துண்டுகள் எவை?")}</h3>
        ${responseForm("gel", ["3000 + 1000 bp", "1500 + 500 bp", "1000 + 250 bp"])}${lessonLink("gel")}`;
    for (const key of ["pores", "polarity", "progress"]) {
        const input = document.getElementById(key);
        input.value = gel[key];
        input.addEventListener("input", () => {
            gel[key] = key === "progress" ? Number(input.value) : input.value;
            updateGel();
        });
    }
    document.getElementById("reset-gel").addEventListener("click", () => {
        Object.assign(gel, {progress: 65, pores: "wide", polarity: "normal"});
        delete responses.gel;
        renderGel();
        document.getElementById("reset-gel").focus();
    });
    bindAnswer("gel", 1, t("The two unknown bands align with the 1500 bp and 500 bp ladder bands.", "தெரியாத இரண்டு பட்டைகளும் அளவுக் குறியீட்டிலுள்ள 1500 bp, 500 bp பட்டைகளுடன் ஒரே மட்டத்தில் உள்ளன."));
    updateGel();
}

function updateGel() {
    const fragments = [3000, 2000, 1500, 1000, 750, 500, 250];
    const dy = size => {
        const fraction = Math.log(3000 / size) / Math.log(12);
        const distance = gel.pores === "wide" ? 36 + 149 * fraction : 11 + 157 * fraction ** 1.35;
        return distance * gel.progress / 100;
    };
    document.getElementById("gel-progress").value = `${gel.progress}%`;
    const band = (x, bp, colour) => `<rect x="${x}" y="${63 + dy(bp)}" width="59" height="4" rx="2" fill="${colour}"/>`;
    const label = (x, y, value, opts = "") => `<text x="${x}" y="${y}" ${opts}>${value}</text>`;
    const diagram = document.getElementById("gel-diagram");
    diagram.innerHTML = `
        <rect width="400" height="290" rx="15" fill="#102a43"/>
        <rect x="70" y="48" width="280" height="209" rx="9" fill="#183d56" stroke="#78aaa9"/>
        <g fill="#effbff" font-family="system-ui" font-size="14">
            ${label(148, 30, t("Ladder", "அளவுக் குறியீடு"), 'text-anchor="middle"')}
            ${label(268, 30, t("Unknown", "தெரியாத மாதிரி"), 'text-anchor="middle"')}
            ${label(43, 64, gel.polarity === "normal" ? "−" : "+", 'font-size="24"')}
            ${label(43, 253, gel.polarity === "normal" ? "+" : "−", 'font-size="24"')}
            <rect x="118" y="56" width="59" height="8" fill="#446e82"/>
            <rect x="238" y="56" width="59" height="8" fill="#446e82"/>
            ${gel.progress === 0 || gel.polarity === "normal" ?
                fragments.map(bp => band(118, bp, "#84e9d6")).join("") + [1500, 500].map(bp => band(238, bp, "#ffdd95")).join("") : ""}
            ${gel.polarity === "normal" && gel.progress >= 52 ?
                fragments.map(bp => label(113, 67 + dy(bp), String(bp), 'text-anchor="end" font-size="9"')).join("") : ""}
        </g>`;
    let observation = t("The fragments are still in the wells.", "DNA துண்டுகள் இன்னும் குழிகளில் உள்ளன.");
    if (gel.progress > 0) {
        observation = gel.polarity === "reverse" ?
            t("DNA moves towards the positive electrode above the wells. Bands do not advance through this gel.", "DNA குழிகளுக்கு மேலே உள்ள நேர்மின்முனையை நோக்கி நகர்கிறது. பட்டைகள் ஜெல் வழியாக முன்னேறுவதில்லை.") :
            t("Smaller fragments travel farther. Compare the vertical positions of the two lanes.", "சிறிய DNA துண்டுகள் அதிகத் தொலைவு நகர்கின்றன. இரு தடங்களிலும் பட்டைகளின் நிலைகளை ஒப்பிடுங்கள்.");
    }
    document.getElementById("gel-observation").textContent = observation;
    const showPositions = gel.progress > 0 && gel.polarity === "normal";
    document.getElementById("gel-equivalent").hidden = !showPositions;
    document.getElementById("gel-positions").textContent = showPositions ?
        t("Relative distance from the wells. Ladder: ", "குழிகளிலிருந்து சார்புத் தொலைவு. அளவுக் குறியீடு: ") +
        fragments.map(size => `${size} bp → ${dy(size).toFixed(1)}`).join(" · ") +
        t(". Unknown: ", ". தெரியாத மாதிரி: ") + [1500, 500].map(size => dy(size).toFixed(1)).join(" · ") : "";
}

function renderCase(key) {
    const items = cases[key];
    const selected = activity[key];
    const item = items[selected];
    const responseKey = key + selected;
    lab.innerHTML = `
        <h2 id="station-title" tabindex="-1">${local(stations[key])}</h2>
        <p class="intro">${t("Choose a case, examine the evidence, then select the strongest conclusion.", "ஒரு நிகழ்வைத் தேர்ந்தெடுத்து, சான்றுகளை ஆராய்ந்து, அவை வலுவாக ஆதரிக்கும் முடிவைத் தெரிவுசெய்யுங்கள்.")}</p>
        <div class="field"><label for="case">${t("Case", "நிகழ்வு")}</label><select id="case">${items.map((entry, index) =>
            `<option value="${index}"${index === selected ? " selected" : ""}>${local(entry.name)}</option>`
        ).join("")}</select></div>
        <div${item.lanes ? ' class="layout"' : ""}>
            <div class="case-data">
                <h3>${t("Observations", "கண்காணிப்புகள்")}</h3>
                <p>${local(item.observation)}</p>
                ${item.table ? reporterTable(item.table) : ""}
                ${item.lanes ? pcrTable(item.lanes) : ""}
            </div>
            ${item.lanes ? pcrFigure(item.lanes) : ""}
        </div>
        <h3 class="question">${t("What does the evidence support?", "சான்றுகள் எந்த முடிவை ஆதரிக்கின்றன?")}</h3>
        ${responseForm(responseKey, item.options.map(local))}${lessonLink(key)}
        `;
    document.getElementById("case").addEventListener("change", event => {
        activity[key] = Number(event.target.value);
        renderCase(key);
        document.getElementById("case").focus();
    });
    bindAnswer(responseKey, item.correct, local(item.reason));
}

const laneNames = [
    ["Positive control", "நேர்மறைக் கட்டுப்பாடு"],
    ["No-template control", "வார்ப்புரு இல்லாத கட்டுப்பாடு"],
    ["Unknown sample", "தெரியாத மாதிரி"]
];

function pcrTable(lanes) {
    return `<table><caption>${t("Expected-size band", "எதிர்பார்த்த அளவுள்ள பட்டை")}</caption><tbody>${
        lanes.map((present, index) => `<tr><th scope="row">${local(laneNames[index])}</th><td>${
            present ? t("Present", "உள்ளது") : t("Absent", "இல்லை")}</td></tr>`).join("")
    }</tbody></table>`;
}

function pcrFigure(lanes) {
    const xValues = [87, 155, 223, 291];
    const labels = ["L", "+", "NTC", "?"];
    return `<figure><svg viewBox="0 0 360 230" aria-hidden="true">
        <rect width="360" height="230" rx="14" fill="#102a43"/>
        <rect x="43" y="40" width="286" height="157" rx="8" fill="#183d56" stroke="#78aaa9"/>
        <g fill="#effbff" font-family="system-ui" font-size="13" text-anchor="middle">${xValues.map((x, i) =>
            `<text x="${x}" y="27">${labels[i]}</text><rect x="${x - 23}" y="50" width="46" height="7" rx="2" fill="#446e82"/>`
        ).join("")}</g>
        <g fill="#84e9d6">${[78, 102, 132, 156, 176].map(y => `<rect x="64" y="${y}" width="46" height="4" rx="2"/>`).join("")}</g>
        <path d="M115 134H321" stroke="#88aabb" stroke-dasharray="3 4"/>
        <g fill="#ffdd95">${lanes.map((present, index) => present ?
            `<rect x="${xValues[index + 1] - 23}" y="132" width="46" height="4" rx="2"/>` : "").join("")}</g>
    </svg><figcaption>${t("L = ladder · + = positive control · NTC = no-template control · ? = unknown", "L = அளவுக் குறியீடு · + = நேர்மறைக் கட்டுப்பாடு · NTC = வார்ப்புரு இல்லாத கட்டுப்பாடு · ? = தெரியாத மாதிரி")}</figcaption></figure>`;
}

function reporterTable(rows) {
    return `<table>
        <caption>${t("Relative reporter signal", "அறிவிப்பான் சைகையின் சார்பு அளவு")}</caption>
        <thead><tr><th scope="col">${t("Tissue", "திசு")}</th><th scope="col">${t("Reporter animal", "அறிவிப்பான் உள்ள விலங்கு")}</th><th scope="col">${t("Control", "ஒப்பீடு")}</th></tr></thead>
        <tbody>${rows.map(([en, ta, signal, control]) => `<tr><th scope="row">${t(en, ta)}</th><td>${signal}</td><td>${control}</td></tr>`).join("")}</tbody>
    </table>`;
}

function responseForm(key, options) {
    const selected = responses[key]?.selected;
    return `<form id="response">
        <fieldset aria-label="${t("Choose one answer", "ஓர் விடையைத் தேர்ந்தெடுக்கவும்")}">
        ${options.map((option, index) => `<label class="option"><input type="radio" name="answer" value="${index}" required${selected === index ? " checked" : ""}><span>${option}</span></label>`).join("")}
        </fieldset>
        <div class="actions"><button class="primary" type="submit">${t("Check answer", "விடையைச் சரிபார்")}</button>
        <button type="button" id="clear-answer">${t("Clear answer", "விடையை அழி")}</button></div>
        <p class="feedback" id="feedback" role="status"></p>
    </form>`;
}

function bindAnswer(key, correct, explanation) {
    const form = document.getElementById("response");
    const feedback = document.getElementById("feedback");
    const refresh = () => {
        const response = responses[key];
        feedback.textContent = response?.checked ?
            (response.selected === correct ?
                t("Correct. ", "சரி. ") + explanation :
                t("Try again. Compare your choice with the observations.", "மீண்டும் முயலுங்கள். உங்கள் தெரிவைக் கண்காணிப்புகளுடன் ஒப்பிடுங்கள்.")) : "";
    };
    form.addEventListener("change", event => {
        responses[key] = {selected: Number(event.target.value), checked: false};
        refresh();
    });
    form.addEventListener("submit", event => {
        event.preventDefault();
        const selected = Number(new FormData(form).get("answer"));
        responses[key] = {selected, checked: true};
        refresh();
    });
    document.getElementById("clear-answer").addEventListener("click", () => {
        delete responses[key];
        form.querySelectorAll("input").forEach(input => { input.checked = false; });
        refresh();
    });
    refresh();
}

language.addEventListener("click", () => {
    tamil = !tamil;
    render();
});
window.addEventListener("hashchange", () => {
    render();
    document.getElementById("station-title").focus();
});
render();
