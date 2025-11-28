// --- 1. ข้อมูลเกม (Game Data) ---
const rods = [
    { name: "เบ็ดไม้", catchRate: 0.3, price: 0 },
    { name: "เบ็ดเหล็กกล้า", catchRate: 0.5, price: 100 },
    { name: "เบ็ดคาร์บอนไฟเบอร์", catchRate: 0.7, price: 500 },
    { name: "เบ็ดไฟฟ้าพลังหมา", catchRate: 0.9, price: 2000 }
];

const boats = [
    { name: "ไม่มี", location: "สระน้ำข้างบ้าน", multiplier: 1.0, price: 0 },
    { name: "เรือยาง", location: "คลองใกล้หมู่บ้าน", multiplier: 1.5, price: 800 },
    { name: "เรือยนต์เล็ก", location: "ทะเลสาบใหญ่", multiplier: 2.5, price: 3500 },
    { name: "เรือสำราญหมา", location: "มหาสมุทรลึก", multiplier: 4.0, price: 10000 }
];

const fishData = [
    // สถานที่ 0: สระน้ำข้างบ้าน
    [
        { name: "ปลาตะเพียน", minVal: 5, maxVal: 15, weight: 0.6 },
        { name: "ปลาดุก", minVal: 8, maxVal: 20, weight: 0.3 },
        { name: "ถุงเท้าเก่า", minVal: 0, maxVal: 0, weight: 0.1 } 
    ],
    // สถานที่ 1: คลองใกล้หมู่บ้าน
    [
        { name: "ปลาซ่อน", minVal: 15, maxVal: 30, weight: 0.5 },
        { name: "ปลาชะโด", minVal: 25, maxVal: 50, weight: 0.4 },
        { name: "เศษไม้", minVal: 0, maxVal: 0, weight: 0.1 }
    ],
    // สถานที่ 2: ทะเลสาบใหญ่
    [
        { name: "ปลาแซลมอน", minVal: 50, maxVal: 100, weight: 0.6 },
        { name: "ปลาฉลามตัวเล็ก", minVal: 120, maxVal: 200, weight: 0.3 },
        { name: "หินมีค่า", minVal: 50, maxVal: 150, weight: 0.1 }
    ],
    // สถานที่ 3: มหาสมุทรลึก
    [
        { name: "ปลาทูน่ายักษ์", minVal: 250, maxVal: 500, weight: 0.7 },
        { name: "สมบัติโบราณ", minVal: 500, maxVal: 1000, weight: 0.2 },
        { name: "พืชทะเลประหลาด", minVal: 100, maxVal: 200, weight: 0.1 }
    ]
];


// --- 2. สถานะผู้เล่น (Player State) ---
let player = {
    money: 0,
    rodLevel: 0,     
    boatLevel: 0,    
    inventory: []    
};


// --- 3. การอ้างอิง DOM และสถานะมินิเกม ---
const castButton = document.getElementById('cast-button');
const goldenRetriever = document.getElementById('golden-retriever');
const minigameArea = document.getElementById('minigame-area');
const progressBar = document.getElementById('progress-bar');
const fishingMessage = document.getElementById('fishing-message');
const saveStatusDisplay = document.getElementById('save-status');

const MAX_PROGRESS = 100;
let minigameProgress = 0;
let progressInterval = null;


// --- 4. ฟังก์ชันแสดงผล (Display Functions) ---

function updateDisplay() {
    document.getElementById('money').textContent = player.money;
    document.getElementById('rod-name').textContent = rods[player.rodLevel].name;
    document.getElementById('boat-name').textContent = boats[player.boatLevel].name;
    document.getElementById('location-name').textContent = boats[player.boatLevel].location;
    document.getElementById('cast-button').textContent = `เหวี่ยงเบ็ด! (ใช้เบ็ด ${rods[player.rodLevel].name})`;
    
    // อัพเดทฉากหลังตามระดับเรือ
    const sceneElement = document.getElementById('fishing-scene');
    sceneElement.className = `location-${player.boatLevel}`;
    
    updateInventoryDisplay();
    updateShopDisplay();
}

function updateInventoryDisplay() {
    const invList = document.getElementById('inventory');
    invList.innerHTML = '';
    
    const counts = player.inventory.reduce((acc, item) => {
        const key = `${item.name} (${item.value} G)`; 
        acc[key] = (acc[key] || 0) + 1;
        return acc;
    }, {});

    for (const itemDetail in counts) {
        const li = document.createElement('li');
        li.textContent = `${itemDetail} x${counts[itemDetail]}`;
        invList.appendChild(li);
    }
}


// --- 5. ตรรกะมินิเกมและแอนิเมชัน ---

function animateCast() {
    // เล่นภาพเคลื่อนไหวการเหวี่ยงเบ็ด
    goldenRetriever.classList.add('is-casting');
    setTimeout(() => {
        goldenRetriever.classList.remove('is-casting');
    }, 1500);
}

function startMinigame() {
    animateCast(); 
    castButton.disabled = true;
    minigameArea.style.display = 'block';
    fishingMessage.textContent = "กำลังรอปลาติดเบ็ด...";
    minigameProgress = 50; 
    progressBar.style.width = '50%';
    
    // ความยาก: ลดลงช้าในระดับเริ่มต้น
    let decayRate;
    if (player.boatLevel === 0) {
        decayRate = 0.5; // ง่ายขึ้นมากสำหรับสระน้ำ
    } else {
        decayRate = 1 + (player.boatLevel * 0.5); // ระดับสูงขึ้นยากขึ้น
    }

    // เริ่มตัวจับเวลาให้ Progress ลดลง
    progressInterval = setInterval(() => {
        minigameProgress -= decayRate;
        if (minigameProgress <= 0) {
            clearInterval(progressInterval);
            endMinigame(false); 
        }
        progressBar.style.width = `${minigameProgress}%`;
    }, 100);

    // เริ่มรับการกด Spacebar
    document.addEventListener('keydown', handleMinigameInput);
}

function handleMinigameInput(event) {
    if (event.code === 'Space' && minigameArea.style.display === 'block') {
        event.preventDefault(); 
        
        minigameProgress += 7; // เพิ่ม Progress เมื่อกด Spacebar
        
        if (minigameProgress >= MAX_PROGRESS) {
            clearInterval(progressInterval);
            endMinigame(true); 
        }
        
        minigameProgress = Math.min(minigameProgress, MAX_PROGRESS);
        progressBar.style.width = `${minigameProgress}%`;
    }
}

function endMinigame(success) {
    // ต้องลบ Event Listener ออกเสมอเมื่อมินิเกมจบ
    document.removeEventListener('keydown', handleMinigameInput); 
    minigameArea.style.display = 'none';
    castButton.disabled = false;
    
    if (success) {
        catchFishLogic();
    } else {
        fishingMessage.textContent = "ปลาหลุดไปแล้ว! 😓 ต้องกด Spacebar ให้เร็วกว่านี้!";
        updateDisplay();
    }
}

function catchFishLogic() {
    const rod = rods[player.rodLevel];
    const boat = boats[player.boatLevel];
    
    // เพิ่มโอกาสสำเร็จจากมินิเกมที่ชนะ
    if (Math.random() < rod.catchRate * 1.2) { 
        
        const currentFishPool = fishData[player.boatLevel];
        let rand = Math.random();
        let selectedFish = null;
        let cumulativeWeight = 0;

        // เลือกปลาตาม Weight
        for (const fish of currentFishPool) {
            cumulativeWeight += fish.weight;
            if (rand <= cumulativeWeight) {
                selectedFish = fish;
                break;
            }
        }
        
        let baseValue = Math.floor(Math.random() * (selectedFish.maxVal - selectedFish.minVal + 1)) + selectedFish.minVal;
        let value = Math.round(baseValue * boat.multiplier);
        
        const caughtItem = {
            name: selectedFish.name,
            value: value
        };
        
        player.inventory.push(caughtItem);
        fishingMessage.textContent = `🥳 เย้! ตกได้ ${caughtItem.name} ที่ ${boat.location}! มูลค่า ${caughtItem.value} G`;

    } else {
        fishingMessage.textContent = `... เบ็ดว่างเปล่า! แต่ก็พยายามได้ดีแล้ว!`;
    }
    
    updateDisplay();
}

castButton.addEventListener('click', startMinigame);


// --- 6. ตรรกะร้านค้า (Shop Logic) ---

function updateShopDisplay() {
    const rodShop = document.getElementById('rod-shop');
    const boatShop = document.getElementById('boat-shop');
    rodShop.innerHTML = '';
    boatShop.innerHTML = '';

    // 1. อัพเกรดเบ็ด
    const nextRodIndex = player.rodLevel + 1;
    if (nextRodIndex < rods.length) {
        const nextRod = rods[nextRodIndex];
        const btn = document.createElement('button');
        btn.textContent = `อัพเกรดเป็น ${nextRod.name} (ราคา ${nextRod.price} G)`;
        btn.onclick = () => buyUpgrade(nextRod.price, () => { player.rodLevel = nextRodIndex; }, nextRod.name);
        rodShop.appendChild(btn);
    } else {
        rodShop.textContent = 'เบ็ดของคุณดีที่สุดแล้ว!';
    }
    
    // 2. ซื้อเรือ
    const nextBoatIndex = player.boatLevel + 1;
    if (nextBoatIndex < boats.length) {
        const nextBoat = boats[nextBoatIndex];
        const btn = document.createElement('button');
        btn.textContent = `ซื้อ ${nextBoat.name} (ราคา ${nextBoat.price} G) - ตกที่ ${nextBoat.location}`;
        btn.onclick = () => buyUpgrade(nextBoat.price, () => { player.boatLevel = nextBoatIndex; }, nextBoat.name);
        boatShop.appendChild(btn);
    } else {
        boatShop.textContent = 'คุณมีเรือที่ดีที่สุดแล้ว!';
    }
}

function buyUpgrade(price, callback, itemName) {
    if (player.money >= price) {
        player.money -= price;
        callback(); 
        alert(`✅ ซื้อ ${itemName} สำเร็จ!`);
        saveGame(); // บันทึกเกม
        updateDisplay();
    } else {
        alert(`❌ เงินไม่พอ! ต้องการ ${price - player.money} G เพิ่ม`);
    }
}

function sellAllFish() {
    let totalRevenue = 0;
    
    if (player.inventory.length === 0) {
        document.getElementById('sell-message').textContent = 'ไม่มีปลาให้ขาย!';
        return;
    }

    player.inventory.forEach(item => {
        totalRevenue += item.value;
    });

    player.money += totalRevenue;
    player.inventory = [];
    
    document.getElementById('sell-message').textContent = `💰 ขายปลาทั้งหมดได้ ${totalRevenue} G!`;
    saveGame(); // บันทึกเกม
    updateDisplay();
}

document.getElementById('sell-all-button').addEventListener('click', sellAllFish);


// --- 7. ฟังก์ชันบันทึก/โหลดเกม (Save/Load Functions) ---

function saveGame() {
    localStorage.setItem('goldenAnglerSave', JSON.stringify(player));
    saveStatusDisplay.textContent = 'สถานะ: บันทึกเกมอัตโนมัติแล้ว';
    setTimeout(() => { saveStatusDisplay.textContent = 'สถานะ: โหลดเกมแล้ว (บันทึกอัตโนมัติ)'; }, 2000);
}

function loadGame() {
    const savedData = localStorage.getItem('goldenAnglerSave');
    if (savedData) {
        player = JSON.parse(savedData);
    } 
    // ไม่ต้องมี alert เพื่อให้เกมลื่นไหล
    updateDisplay();
}

function initGame() {
    loadGame(); 
    // ตั้งเวลาบันทึกเกมอัตโนมัติทุก ๆ 30 วินาที
    setInterval(saveGame, 30000); 
}

// --- 8. เริ่มต้นเกม (Initialization) ---
document.addEventListener('DOMContentLoaded', initGame);