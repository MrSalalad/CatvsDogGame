// --- Math & Helpers ---
function distance(obj1, obj2) {
    return Math.hypot(obj1.x - obj2.x, obj1.y - obj2.y);
}

function pointDistance(x1, y1, x2, y2) {
    return Math.hypot(x1 - x2, y1 - y2);
}

function spawnItem(array, radius, img) {
    array.push({ 
        x: Math.random() * (canvas.width - 40) + 20, 
        y: Math.random() * (canvas.height - 40) + 20, 
        radius: radius, 
        img: img 
    });
}