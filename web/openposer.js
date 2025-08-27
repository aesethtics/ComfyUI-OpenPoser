import { app } from "../../scripts/app.js";

app.registerExtension({
    name: "OpenPoser",

    async beforeRegisterNodeDef(nodeType, nodeData, app) {
        if (nodeData.name === "OpenPoser") {
            const onNodeCreated = nodeType.prototype.onNodeCreated;
            nodeType.prototype.onNodeCreated = function () {
                const result = onNodeCreated?.apply(this, arguments);

                // Initialize all 18 OpenPose joint positions in T-pose
                this.dots = [
                    // Head
                    { x: 512, y: 200, color: "#FF0000" }, // 0 nose
                    { x: 512, y: 250, color: "#FF5500" }, // 1 neck
                    // Arms
                    { x: 450, y: 250, color: "#FFAA00" }, // 2 right shoulder  
                    { x: 400, y: 300, color: "#FFFF00" }, // 3 right elbow
                    { x: 350, y: 350, color: "#AAFF00" }, // 4 right wrist
                    { x: 574, y: 250, color: "#55FF00" }, // 5 left shoulder
                    { x: 624, y: 300, color: "#00FF00" }, // 6 left elbow
                    { x: 674, y: 350, color: "#00FF55" }, // 7 left wrist
                    // Torso & Legs  
                    { x: 480, y: 400, color: "#00FFAA" }, // 8 right hip
                    { x: 480, y: 500, color: "#00FFFF" }, // 9 right knee
                    { x: 480, y: 600, color: "#00AAFF" }, // 10 right ankle
                    { x: 544, y: 400, color: "#0055FF" }, // 11 left hip
                    { x: 544, y: 500, color: "#0000FF" }, // 12 left knee
                    { x: 544, y: 600, color: "#5500FF" }, // 13 left ankle
                    // Face
                    { x: 500, y: 190, color: "#AA00FF" }, // 14 right eye
                    { x: 524, y: 190, color: "#FF00FF" }, // 15 left eye
                    { x: 490, y: 180, color: "#FF00AA" }, // 16 right ear
                    { x: 534, y: 180, color: "#FF0055" }  // 17 left ear
                ];

                // Define bone connections
                this.bones = [
                    { joint1: 1, joint2: 2, color: "#990000" },  // Right Shoulderblade
                    { joint1: 1, joint2: 5, color: "#993300" },  // Left Shoulderblade
                    { joint1: 2, joint2: 3, color: "#996600" },  // Right Arm
                    { joint1: 3, joint2: 4, color: "#999900" },  // Right Forearm
                    { joint1: 5, joint2: 6, color: "#669900" },  // Left Arm
                    { joint1: 6, joint2: 7, color: "#339900" },  // Left Forearm
                    { joint1: 1, joint2: 8, color: "#009900" },  // Right Torso
                    { joint1: 8, joint2: 9, color: "#009933" },  // Right Upper Leg
                    { joint1: 9, joint2: 10, color: "#009966" }, // Right Lower Leg
                    { joint1: 1, joint2: 11, color: "#009999" }, // Left Torso
                    { joint1: 11, joint2: 12, color: "#006699" },// Left Upper Leg
                    { joint1: 12, joint2: 13, color: "#003399" },// Left Lower Leg
                    { joint1: 1, joint2: 0, color: "#000099" },  // Head
                    { joint1: 0, joint2: 14, color: "#330099" }, // Right Eyebrow
                    { joint1: 14, joint2: 16, color: "#660099" },// Right Ear
                    { joint1: 0, joint2: 15, color: "#990099" }, // Left Eyebrow
                    { joint1: 15, joint2: 17, color: "#990066" } // Left Ear
                ];

                // Initialize drag state
                this.dragging = false;
                this.draggedDotIndex = -1;
                this.draggingAll = false;
                this.dragStartPos = null;
                this.originalDots = null;
                this.dotSize = 4;
                this.hitTolerance = 7;

                // Helper method to stop all dragging
                this.stopDragging = function () {
                    this.dragging = false;
                    this.draggedDotIndex = -1;
                    this.draggingAll = false;
                    this.dragStartPos = null;
                    this.originalDots = null;
                };

                // Create the interactive widget
                setTimeout(() => {
                    this.setupOpenPoser();
                }, 100);

                return result;
            };

            // Setup the interactive canvas
            nodeType.prototype.setupOpenPoser = function () {
                // Override drawing to show our canvas
                const originalOnDrawForeground = this.onDrawForeground;
                this.onDrawForeground = function (ctx) {
                    if (originalOnDrawForeground) {
                        originalOnDrawForeground.call(this, ctx);
                    }

                    // Calculate widget position
                    const startY = this.widgets ? this.widgets.length * 30 + 10 : 10;
                    const canvasSize = Math.min(this.size[0] - 20, 400);

                    // Draw black background
                    ctx.fillStyle = "#000000";
                    ctx.fillRect(10, startY, canvasSize, canvasSize);

                    // Draw border
                    ctx.strokeStyle = "#666666";
                    ctx.lineWidth = 2;
                    ctx.strokeRect(10, startY, canvasSize, canvasSize);

                    // Draw bones first (so dots appear on top)
                    const scale = canvasSize / 1024.0;

                    for (let i = 0; i < this.bones.length; i++) {
                        const bone = this.bones[i];
                        const dot1 = this.dots[bone.joint1];
                        const dot2 = this.dots[bone.joint2];

                        if (dot1 && dot2) {
                            const x1 = 10 + dot1.x * scale;
                            const y1 = startY + dot1.y * scale;
                            const x2 = 10 + dot2.x * scale;
                            const y2 = startY + dot2.y * scale;

                            ctx.strokeStyle = bone.color;
                            ctx.lineWidth = 3;
                            ctx.lineCap = 'round';
                            ctx.beginPath();
                            ctx.moveTo(x1, y1);
                            ctx.lineTo(x2, y2);
                            ctx.stroke();
                        }
                    }

                    // Draw dots on top
                    for (let i = 0; i < this.dots.length; i++) {
                        const dot = this.dots[i];
                        const dotX = 10 + dot.x * scale;
                        const dotY = startY + dot.y * scale;

                        ctx.fillStyle = dot.color;
                        ctx.beginPath();
                        ctx.arc(dotX, dotY, this.dotSize, 0, 2 * Math.PI);
                        ctx.fill();
                    }
                };

                // Handle mouse events
                const originalOnMouseDown = this.onMouseDown;
                this.onMouseDown = function (e, pos, graphCanvas) {
                    const startY = this.widgets ? this.widgets.length * 30 + 10 : 10;
                    const canvasSize = Math.min(this.size[0] - 20, 400);

                    // Check if click is in canvas area
                    if (pos[0] >= 10 && pos[0] <= 10 + canvasSize &&
                        pos[1] >= startY && pos[1] <= startY + canvasSize) {

                        const scale = canvasSize / 1024.0;

                        // First check if clicking directly ON a dot - if so, drag only that dot
                        for (let i = 0; i < this.dots.length; i++) {
                            const dot = this.dots[i];
                            const dotX = 10 + dot.x * scale;
                            const dotY = startY + dot.y * scale;

                            const distanceToDot = Math.sqrt(
                                Math.pow(pos[0] - dotX, 2) +
                                Math.pow(pos[1] - dotY, 2)
                            );

                            // If clicking within dot radius + tolerance, drag individual dot
                            if (distanceToDot <= this.dotSize + this.hitTolerance) {
                                this.dragging = true;
                                this.draggedDotIndex = i;
                                this.setDirtyCanvas(true);
                                return true;
                            }
                        }

                        // Otherwise, default behavior: drag all dots
                        this.draggingAll = true;
                        this.dragStartPos = { x: pos[0], y: pos[1] };
                        this.originalDots = this.dots.map(dot => ({ x: dot.x, y: dot.y, color: dot.color }));
                        return true;
                    }

                    if (originalOnMouseDown) {
                        return originalOnMouseDown.call(this, e, pos, graphCanvas);
                    }
                    return false;
                };

                // Handle mouse move for dragging
                const originalOnMouseMove = this.onMouseMove;
                this.onMouseMove = function (e, pos, graphCanvas) {
                    const startY = this.widgets ? this.widgets.length * 30 + 10 : 10;
                    const canvasSize = Math.min(this.size[0] - 20, 400);
                    const scale = 1024.0 / canvasSize;

                    // Check if mouse is within the canvas bounds
                    const mouseInBounds = (pos[0] >= 10 && pos[0] <= 10 + canvasSize &&
                        pos[1] >= startY && pos[1] <= startY + canvasSize);

                    if (!mouseInBounds) {
                        // Mouse is outside canvas - stop any dragging operations
                        this.stopDragging();
                        return false;
                    }

                    // Handle dragging all dots (Shift+drag)
                    if (this.draggingAll && this.dragStartPos && this.originalDots) {
                        const deltaX = (pos[0] - this.dragStartPos.x) * scale;
                        const deltaY = (pos[1] - this.dragStartPos.y) * scale;

                        for (let i = 0; i < this.dots.length; i++) {
                            const originalDot = this.originalDots[i];
                            this.dots[i].x = originalDot.x + deltaX;
                            this.dots[i].y = originalDot.y + deltaY;
                        }

                        this.updateDotsData();
                        this.setDirtyCanvas(true);
                        return true;
                    }

                    // Handle dragging individual dot
                    if (this.dragging && this.draggedDotIndex >= 0) {
                        const newX = (pos[0] - 10) * scale;
                        const newY = (pos[1] - startY) * scale;

                        this.dots[this.draggedDotIndex].x = newX;
                        this.dots[this.draggedDotIndex].y = newY;

                        this.updateDotsData();
                        this.setDirtyCanvas(true);
                        return true;
                    }

                    if (originalOnMouseMove) {
                        return originalOnMouseMove.call(this, e, pos, graphCanvas);
                    }
                    return false;
                };

                // Handle mouse up
                const originalOnMouseUp = this.onMouseUp;
                this.onMouseUp = function (e, pos, graphCanvas) {
                    if (this.dragging || this.draggingAll) {
                        this.stopDragging();
                        return true;
                    }

                    if (originalOnMouseUp) {
                        return originalOnMouseUp.call(this, e, pos, graphCanvas);
                    }
                    return false;
                };

                // Handle mouse leave
                const originalOnMouseLeave = this.onMouseLeave;
                this.onMouseLeave = function (e, pos, graphCanvas) {
                    if (this.dragging || this.draggingAll) {
                        this.stopDragging();
                    }

                    if (originalOnMouseLeave) {
                        return originalOnMouseLeave.call(this, e, pos, graphCanvas);
                    }
                    return false;
                };

                // Add reset button widget
                const resetButton = this.addWidget("button", "Reset T-Pose", "", () => {
                    this.dots = [
                        // Head
                        { x: 512, y: 200, color: "#FF0000" }, // 0 nose
                        { x: 512, y: 250, color: "#FF5500" }, // 1 neck
                        // Arms
                        { x: 450, y: 250, color: "#FFAA00" }, // 2 right shoulder  
                        { x: 400, y: 300, color: "#FFFF00" }, // 3 right elbow
                        { x: 350, y: 350, color: "#AAFF00" }, // 4 right wrist
                        { x: 574, y: 250, color: "#55FF00" }, // 5 left shoulder
                        { x: 624, y: 300, color: "#00FF00" }, // 6 left elbow
                        { x: 674, y: 350, color: "#00FF55" }, // 7 left wrist
                        // Torso & Legs  
                        { x: 480, y: 400, color: "#00FFAA" }, // 8 right hip
                        { x: 480, y: 500, color: "#00FFFF" }, // 9 right knee
                        { x: 480, y: 600, color: "#00AAFF" }, // 10 right ankle
                        { x: 544, y: 400, color: "#0055FF" }, // 11 left hip
                        { x: 544, y: 500, color: "#0000FF" }, // 12 left knee
                        { x: 544, y: 600, color: "#5500FF" }, // 13 left ankle
                        // Face
                        { x: 500, y: 190, color: "#AA00FF" }, // 14 right eye
                        { x: 524, y: 190, color: "#FF00FF" }, // 15 left eye
                        { x: 490, y: 180, color: "#FF00AA" }, // 16 right ear
                        { x: 534, y: 180, color: "#FF0055" }  // 17 left ear
                    ];

                    this.updateDotsData();
                    this.setDirtyCanvas(true);
                });

                // Add dot size control widget
                const dotSizeWidget = this.addWidget("number", "dot_size", this.dotSize, (value) => {
                    this.dotSize = value;
                    this.setDirtyCanvas(true);
                }, {
                    min: 2,
                    max: 12,
                    step: 1
                });

                // Make sure node is big enough for widgets + canvas
                const minHeight = (this.widgets ? this.widgets.length * 30 + 10 : 10) + 400 + 20;
                if (this.size[1] < minHeight) {
                    this.size[1] = minHeight;
                }

                // Add dots data widget
                const dotsWidget = this.addWidget("text", "dots_data", "");

                // Update dots data method
                this.updateDotsData = function () {
                    const jsonData = JSON.stringify(this.dots);
                    dotsWidget.value = jsonData;
                };

                this.updateDotsData();
            };
        }
    }
});