const appContainer = document.getElementById('app-container') || document.getElementById('interactive-content');

// State Management
let state = {
    stage: 0,
    scores: {
        emotional: 0,
        principled: 0,
        practical: 0
    }
};

// Data Structure for the Journey
const journey = [
    // Stage 0: Intro
    {
        type: 'intro',
        title: "آخر مرة سمعت صوت ضميرك، كنت وين؟",
        button: "ابدأ الرحلة",
        next: () => advance(1)
    },
    // Stage 1: Who are you?
    {
        type: 'question',
        title: "لما تقع في موقف صعب، أول شي بتفكر فيه إيش؟",
        options: [
            { text: "تأثيره على الناس من حولي", trait: 'emotional' },
            { text: "شو الصح والغلط، بغض النظر عن شيء", trait: 'principled' },
            { text: "شو المفيد والمنطقي في هذي اللحظة", trait: 'practical' }
        ]
    },
    // Stage 2: Scenario 1
    {
        type: 'scenario',
        text: "أنت موظف واكتشفت إن مديرك المباشر، وهو الشخص اللي وقف معك وساعدك توصل لوضعك الحالي، بيكذب على الشركة في تقارير مهمة.",
        options: [
            { text: "أواجهه بيني وبينه، وأحاول أحلها ودياً", trait: 'practical', feedback: "اخترت المواجهة الخاصة. أنت تفضل الحلول العملية اللي تحفظ العلاقات وتحاول تصلح الغلط بدون ضرر كبير." },
            { text: "أبلغ الإدارة فوراً، الصح صح مهما كان الثمن", trait: 'principled', feedback: "اخترت المواجهة المباشرة والمبدئية. بالنسبة لك، الحق والشفافية أهم من المشاعر الشخصية أو الولاء." },
            { text: "أسكت وأغض الطرف، وفاءً له على مساعدته لي", trait: 'emotional', feedback: "اخترت الوفاء. أنت تقدّر العلاقات وتشوف إن الامتنان لمواقف الناس السابقة أهم من القواعد الصارمة." }
        ]
    },
    // Stage 3: Scenario 2
    {
        type: 'scenario',
        text: "صديق مقرب لك ارتكب خطأ في العمل ممكن يتسبب في فصل زميل بريء. صديقك يترجاك تسكت لأنه يمر بظروف مادية قاسية ومحتاج الوظيفة بشدة.",
        options: [
            { text: "أقول الحقيقة وأبرئ الزميل، الظلم مرفوض", trait: 'principled', feedback: "اخترت العدل. ضميرك المبدئي لا يقبل أن يدفع إنسان بريء ثمن أخطاء الآخرين، حتى لو كان المخطئ أقرب الناس لك." },
            { text: "أساعد صديقي وأغطي عليه، الصديق وقت الضيق", trait: 'emotional', feedback: "اخترت التعاطف. الألم المباشر لصديقك يغلب عندك على مفهوم العدالة المجردة. العلاقات بالنسبة لك هي الأولوية." },
            { text: "أضغط على صديقي يعترف بنفسه، بس ما أبلغ عنه", trait: 'practical', feedback: "اخترت التوازن. تحاول الوصول لأقل الأضرار الممكنة، تعطي فرصة للصواب أن يحدث دون أن تكون أنت القاضي أو الجلاد." }
        ]
    },
    // Stage 4: Dilemma
    {
        type: 'scenario',
        text: "في الشارع، وجدت محفظة مليئة بالمال. بداخلها بطاقة تُظهر أن صاحبها رجل ثري جداً ومعروف بعدم مسؤوليته. في نفس اليوم، التقيت بعائلة فقيرة مهددة بالطرد من منزلها وتحتاج مبلغاً أصغر بكثير من المتاح.",
        options: [
            { text: "أعيد المحفظة لصاحبها، الأمانة لا تتجزأ", trait: 'principled', feedback: "اخترت المبدأ المطلق. في عالمك العقلاني، السرقة سرقة والأمانة أمانة، ولا يجب أن تتغير المبادئ بتغير ظروف الأشخاص." },
            { text: "أعطي العائلة ما تحتاجه وأعيد الباقي، الرحمة أولاً", trait: 'emotional', feedback: "اخترت الرحمة. ضميرك يرى أن إنقاذ عائلة من التشرد أهم من حماية أموال شخص لن يتأثر بفقدانها. أنت تضع الإنسان فوق النص." },
            { text: "أتركها في أقرب مركز شرطة والمسؤولية عليهم", trait: 'practical', feedback: "اخترت النظام. أنت تفضل أن تدير الأمور عبر قنواتها الرسمية، لترفع عن كاهلك عبء اتخاذ القرار الأخلاقي المعقد." }
        ]
    },
    // Stage 5: Report (Generated dynamically)
    {
        type: 'report'
    },
    // Stage 6: The Daily Companion
    {
        type: 'newsletter',
        title: "بدك نواصل الرحلة؟",
        text: "إذا أردت، يمكننا إرسال سؤال واحد بسيط إلى بريدك مرة كل أسبوع. سؤال يجعلك تفكر، دون مقالات ولا مواعظ.",
        button: "نعم، أرسل لي",
        skip: "لا، شكراً. تكفيني هذه الرحلة."
    }
];

// Core Logic
function render() {
    // Fade out first
    appContainer.classList.remove('fade-in');
    appContainer.classList.add('fade-out');

    setTimeout(() => {
        appContainer.innerHTML = ''; // Clear current content
        const currentData = journey[state.stage];

        if (currentData.type === 'intro') {
            appContainer.innerHTML = `
                <h1 class="quote-text">${currentData.title}</h1>
                <button class="btn" onclick="advance(1)">${currentData.button}</button>
            `;
        } 
        else if (currentData.type === 'question') {
            let optionsHtml = currentData.options.map((opt, index) => 
                `<button class="btn" onclick="handleChoice('${opt.trait}')">${opt.text}</button>`
            ).join('');

            appContainer.innerHTML = `
                <h1 class="quote-text">${currentData.title}</h1>
                <div class="options-container">
                    ${optionsHtml}
                </div>
            `;
        }
        else if (currentData.type === 'scenario') {
            let optionsHtml = currentData.options.map((opt, index) => 
                `<button class="btn" onclick="handleScenarioChoice('${opt.trait}', ${index})">${opt.text}</button>`
            ).join('');

            appContainer.innerHTML = `
                <p class="story-text">${currentData.text}</p>
                <div class="options-container">
                    ${optionsHtml}
                </div>
            `;
        }
        else if (currentData.type === 'feedback') {
            appContainer.innerHTML = `
                <p class="quote-text highlight">${currentData.feedback}</p>
                <button class="btn" onclick="advance(1)" style="margin-top: 2rem;">أكمل الرحلة</button>
            `;
        }
        else if (currentData.type === 'report') {
            const report = generateReport();
            appContainer.innerHTML = `
                <div class="report-card">
                    <p>${report.text}</p>
                    <div class="value-list">
                        ${report.values.map(v => `<span class="value-tag">${v}</span>`).join('')}
                    </div>
                </div>
                <button class="btn" onclick="advance(1)" style="margin-top: 2rem;">التالي</button>
            `;
        }
        else if (currentData.type === 'newsletter') {
            appContainer.innerHTML = `
                <h1 style="margin-bottom: 1rem;">${currentData.title}</h1>
                <p style="text-align: center; margin-bottom: 2rem;">${currentData.text}</p>
                <div class="input-group">
                    <input type="email" placeholder="بريدك الإلكتروني" class="email-input" id="email-input">
                    <button class="btn" onclick="finishJourney()">أشترك</button>
                    <button class="btn" style="background: transparent; border: none; font-size: 0.9rem; opacity: 0.7;" onclick="finishJourney()">${currentData.skip}</button>
                </div>
            `;
        }
        else if (currentData.type === 'end') {
            appContainer.innerHTML = `
                <h1 class="quote-text" style="color: var(--accent);">رحلة سعيدة.</h1>
                <p style="text-align: center;">الضمير ليس وجهة نصل إليها، هو رحلة لا تنتهي.</p>
            `;
        }

        // Fade in new content
        appContainer.classList.remove('fade-out');
        appContainer.classList.add('fade-in');
    }, 800); // Wait for fade out animation
}

function advance(step) {
    state.stage += step;
    render();
}

function handleChoice(trait) {
    state.scores[trait] += 1;
    advance(1);
}

function handleScenarioChoice(trait, choiceIndex) {
    state.scores[trait] += 1;
    const currentData = journey[state.stage];
    const feedbackText = currentData.options[choiceIndex].feedback;
    
    // Insert feedback stage dynamically
    const feedbackStage = {
        type: 'feedback',
        feedback: feedbackText
    };
    
    journey.splice(state.stage + 1, 0, feedbackStage);
    advance(1);
}

function generateReport() {
    const { emotional, principled, practical } = state.scores;
    let text = "";
    let values = [];

    if (emotional > principled && emotional > practical) {
        text = "أنت إنسان يؤمن أن العَلاقات والمرحمة أقدس من القواعد الجافة. في اللحظات الصعبة، تختار الإنسان على المبدأ المجرد. تجد صعوبة في اتخاذ قرارات قد تؤذي مشاعر الآخرين أو تضرهم حتى لو كان الحق معك. هذا ليس ضعفاً، بل هو نوع نادر من النبل والشجاعة القلبية.";
        values = ["التعاطف", "الوفاء", "الرحمة"];
    } else if (principled > emotional && principled > practical) {
        text = "أنت إنسان ذو بوصلة أخلاقية صارمة. تؤمن بأن الصح يبقى صحاً والغلط يبقى غلطاً، مهما تغيرت الأسماء والوجوه. المبادئ بالنسبة لك هي الأساس الذي نبني عليه الحياة. في أوقات التوتر، تختار ما يمليه عليك الواجب والعدل، وقد تبدو قاسياً أحياناً، لكنها قسوة الميزان العادل.";
        values = ["العدالة", "الصراحة", "الموضوعية"];
    } else if (practical > emotional && practical > principled) {
        text = "أنت إنسان يتسم بالعقلانية الهادئة والبراغماتية. لا تنجرف وراء العواطف الجياشة ولا المبادئ العمياء التي قد تهدم كل شيء. تبحث دائماً عن الحل الوسط، القرار الذي يقلل الأضرار قدر الإمكان. في التحديات، تبدو كالربان الذي يفضل النجاة بالسفينة على الغرق مع الشعارات.";
        values = ["التوازن", "المنطق", "الهدوء"];
    } else {
        // Mixed
        text = "شخصيتك تتسم بالتعقيد الجميل والوعي المرتفع. لا توجد قاعدة واحدة تحكمك، ففي بعض الأحيان تغلب عاطفتك، وفي أحيان أخرى تحتكم إلى مبادئك أو منطقك. هذا التوازن المستمر يجعلك قادراً على رؤية زوايا متعددة لأي مشكلة تتوه فيها البقية.";
        values = ["المرونة", "الحكمة", "التحليل"];
    }

    // Add tension point
    text += " <br><br><span style='color: var(--accent);'>نقطة للتفكير:</span> في المرة القادمة التي تتخذ فيها قراراً، جرب أن تشعر كيف يكون الخيار المعاكس تماماً لطبيعتك المعتادة.";

    return { text, values };
}

function finishJourney() {
    journey.push({ type: 'end' });
    advance(1);
}

// Initialize
function startJourney() {
    if (appContainer) {
        appContainer.classList.add('fade-in');
        render();
    }
}

window.onload = startJourney;
