window.CK = window.CK || {};

window.CK.PROBLEMS = [
    {
        id: "mass-001",
        topic: "mass-to-mol",
        question: "산소 분자(O₂) 32 g은 몇 mol인가? (O의 원자량 = 16)",
        choices: ["0.5 mol", "1 mol", "2 mol", "16 mol"],
        correctIndex: 1,
        explanation: "O₂의 분자량 = 32 g/mol. 32 g ÷ 32 g/mol = 1 mol"
    },
    {
        id: "vol-001",
        topic: "mol-to-volume",
        question: "표준상태(STP)에서 이산화탄소(CO₂) 2 mol의 부피는?",
        choices: ["11.2 L", "22.4 L", "44.8 L", "67.2 L"],
        correctIndex: 2,
        explanation: "표준 몰부피 22.4 L/mol × 2 mol = 44.8 L"
    },
    {
        id: "avo-001",
        topic: "mol-to-particles",
        question: "물(H₂O) 1.5 mol에 들어있는 분자 수는? (아보가드로 수 = 6.02×10²³)",
        choices: ["3.01×10²³개", "6.02×10²³개", "9.03×10²³개", "1.204×10²⁴개"],
        correctIndex: 2,
        explanation: "1.5 mol × 6.02×10²³ = 9.03×10²³ 개"
    },
    {
        id: "mass-002",
        topic: "mass-to-mol",
        question: "수소 기체(H₂) 4 g은 몇 mol인가? (H의 원자량 = 1)",
        choices: ["1 mol", "2 mol", "4 mol", "0.5 mol"],
        correctIndex: 1,
        explanation: "H₂의 분자량 = 2 g/mol. 4 g ÷ 2 g/mol = 2 mol"
    },
    {
        id: "vol-002",
        topic: "volume-to-mol",
        question: "표준상태에서 질소 기체(N₂) 11.2 L는 몇 mol인가?",
        choices: ["0.25 mol", "0.5 mol", "1 mol", "2 mol"],
        correctIndex: 1,
        explanation: "11.2 L ÷ 22.4 L/mol = 0.5 mol"
    },
    {
        id: "mass-003",
        topic: "mass-to-mol",
        question: "나트륨(Na) 46 g은 몇 mol인가? (Na의 원자량 = 23)",
        choices: ["1 mol", "2 mol", "0.5 mol", "23 mol"],
        correctIndex: 1,
        explanation: "46 g ÷ 23 g/mol = 2 mol"
    },
    {
        id: "mol-mass-001",
        topic: "mol-to-mass",
        question: "메테인(CH₄) 0.5 mol의 질량은? (C = 12, H = 1)",
        choices: ["4 g", "8 g", "16 g", "32 g"],
        correctIndex: 1,
        explanation: "CH₄의 분자량 = 16 g/mol. 0.5 mol × 16 g/mol = 8 g"
    },
    {
        id: "part-mol-001",
        topic: "particles-to-mol",
        question: "암모니아(NH₃) 분자 3.01×10²³개는 몇 mol인가?",
        choices: ["0.25 mol", "0.5 mol", "1 mol", "2 mol"],
        correctIndex: 1,
        explanation: "3.01×10²³ ÷ 6.02×10²³ = 0.5 mol"
    },
    {
        id: "vol-003",
        topic: "mol-to-volume",
        question: "표준상태에서 일산화탄소(CO) 1 mol의 부피는?",
        choices: ["11.2 L", "22.4 L", "44.8 L", "6.02×10²³ L"],
        correctIndex: 1,
        explanation: "모든 기체는 STP에서 1 mol당 22.4 L"
    },
    {
        id: "mass-004",
        topic: "mass-to-mol",
        question: "염화나트륨(NaCl) 58.5 g은 몇 mol인가? (Na = 23, Cl = 35.5)",
        choices: ["0.5 mol", "1 mol", "2 mol", "58.5 mol"],
        correctIndex: 1,
        explanation: "NaCl의 화학식량 = 58.5 g/mol. 58.5 ÷ 58.5 = 1 mol"
    },
    {
        id: "vol-mass-001",
        topic: "volume-to-mass",
        question: "STP에서 산소 기체(O₂) 11.2 L의 질량은? (O = 16)",
        choices: ["8 g", "16 g", "22.4 g", "32 g"],
        correctIndex: 1,
        explanation: "11.2 L ÷ 22.4 L/mol = 0.5 mol. 0.5 mol × 32 g/mol = 16 g"
    },
    {
        id: "atoms-001",
        topic: "mol-to-atoms",
        question: "수소 기체(H₂) 1 mol에 들어있는 수소 원자의 수는?",
        choices: ["6.02×10²³개", "1.204×10²⁴개", "3.01×10²³개", "2 mol"],
        correctIndex: 1,
        explanation: "H₂ 분자 1개당 H 원자 2개 → 1 mol × 2 × 6.02×10²³ = 1.204×10²⁴ 개"
    },
    {
        id: "mol-mass-002",
        topic: "mol-to-mass",
        question: "탄산칼슘(CaCO₃) 0.2 mol의 질량은? (Ca = 40, C = 12, O = 16)",
        choices: ["10 g", "20 g", "50 g", "100 g"],
        correctIndex: 1,
        explanation: "CaCO₃의 화학식량 = 40 + 12 + 48 = 100 g/mol. 0.2 × 100 = 20 g"
    },
    {
        id: "mass-005",
        topic: "mass-to-mol",
        question: "물(H₂O) 36 g은 몇 mol인가? (H = 1, O = 16)",
        choices: ["1 mol", "2 mol", "3 mol", "18 mol"],
        correctIndex: 1,
        explanation: "H₂O의 분자량 = 18 g/mol. 36 ÷ 18 = 2 mol"
    },
    {
        id: "atoms-002",
        topic: "mol-to-particles",
        question: "알루미늄(Al) 0.5 mol에 들어있는 원자 수는?",
        choices: ["1.505×10²³개", "3.01×10²³개", "6.02×10²³개", "1.204×10²⁴개"],
        correctIndex: 1,
        explanation: "0.5 mol × 6.02×10²³ = 3.01×10²³ 개"
    },
    {
        id: "vol-004",
        topic: "volume-to-mol",
        question: "STP에서 이산화황(SO₂) 4.48 L는 몇 mol인가?",
        choices: ["0.1 mol", "0.2 mol", "0.5 mol", "1 mol"],
        correctIndex: 1,
        explanation: "4.48 L ÷ 22.4 L/mol = 0.2 mol"
    },
    {
        id: "mol-mass-003",
        topic: "mol-to-mass",
        question: "마그네슘(Mg) 0.1 mol의 질량은? (Mg = 24)",
        choices: ["1.2 g", "2.4 g", "12 g", "24 g"],
        correctIndex: 1,
        explanation: "0.1 mol × 24 g/mol = 2.4 g"
    },
    {
        id: "atoms-003",
        topic: "mol-to-atoms",
        question: "산소 기체(O₂) 2 mol에 들어있는 산소 원자(O) 수는?",
        choices: ["6.02×10²³개", "1.204×10²⁴개", "2.408×10²⁴개", "4 mol"],
        correctIndex: 2,
        explanation: "O₂ 분자 1개당 O 원자 2개 → 2 × 2 × 6.02×10²³ = 2.408×10²⁴ 개"
    },
    {
        id: "mass-006",
        topic: "mass-to-mol",
        question: "이산화탄소(CO₂) 88 g은 몇 mol인가? (C = 12, O = 16)",
        choices: ["1 mol", "2 mol", "3 mol", "4 mol"],
        correctIndex: 1,
        explanation: "CO₂의 분자량 = 44 g/mol. 88 ÷ 44 = 2 mol"
    },
    {
        id: "vol-005",
        topic: "mol-to-volume",
        question: "STP에서 염화수소(HCl) 기체 0.25 mol의 부피는?",
        choices: ["2.8 L", "5.6 L", "11.2 L", "22.4 L"],
        correctIndex: 1,
        explanation: "0.25 mol × 22.4 L/mol = 5.6 L"
    }
];

window.CK.pickProblem = (function () {
    let available = [];
    function reshuffle() {
        available = window.CK.PROBLEMS.map(p => p.id);
        for (let i = available.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [available[i], available[j]] = [available[j], available[i]];
        }
    }
    return function pick() {
        if (available.length === 0) reshuffle();
        const id = available.pop();
        return window.CK.PROBLEMS.find(p => p.id === id);
    };
})();
