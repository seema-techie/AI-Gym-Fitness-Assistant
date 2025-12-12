module.exports = [
"[externals]/react/jsx-dev-runtime [external] (react/jsx-dev-runtime, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("react/jsx-dev-runtime", () => require("react/jsx-dev-runtime"));

module.exports = mod;
}),
"[project]/frontend/pages/workout.js [ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Workout
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/react/jsx-dev-runtime [external] (react/jsx-dev-runtime, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/react [external] (react, cjs)");
;
;
function Workout() {
    const videoRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null);
    const canvasRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null); // For pose landmarks
    const progressRef = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useRef"])(null); // For circular progress
    const [reps, setReps] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])(0);
    const [stage, setStage] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])('up');
    const [sessions, setSessions] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])([]);
    const [userId] = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useState"])("user123");
    const targetReps = 10; // Set your target reps
    // Pose detection
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useEffect"])(()=>{
        let pose = null;
        let camera = null;
        async function init() {
            const mpPose = await (()=>{
                const e = new Error("Cannot find module '@mediapipe/pose'");
                e.code = 'MODULE_NOT_FOUND';
                throw e;
            })();
            const mpDrawing = await (()=>{
                const e = new Error("Cannot find module '@mediapipe/drawing_utils'");
                e.code = 'MODULE_NOT_FOUND';
                throw e;
            })();
            const mpCamera = await (()=>{
                const e = new Error("Cannot find module '@mediapipe/camera_utils'");
                e.code = 'MODULE_NOT_FOUND';
                throw e;
            })();
            pose = new mpPose.Pose({
                locateFile: (f)=>`https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.4/${f}`
            });
            pose.setOptions({
                modelComplexity: 0,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });
            pose.onResults((results)=>{
                const canvas = canvasRef.current;
                const ctx = canvas.getContext("2d");
                canvas.width = videoRef.current.videoWidth;
                canvas.height = videoRef.current.videoHeight;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                if (results.poseLandmarks) {
                    mpDrawing.drawConnectors(ctx, results.poseLandmarks, mpPose.POSE_CONNECTIONS, {
                        color: "#00FF00",
                        lineWidth: 2
                    });
                    mpDrawing.drawLandmarks(ctx, results.poseLandmarks, {
                        color: "#FF0000",
                        lineWidth: 1
                    });
                    const lm = results.poseLandmarks;
                    const hip = lm[24] || lm[23];
                    const knee = lm[26] || lm[25];
                    const ankle = lm[28] || lm[27];
                    function angle(A, B, C) {
                        const AB = {
                            x: A.x - B.x,
                            y: A.y - B.y
                        };
                        const CB = {
                            x: C.x - B.x,
                            y: C.y - B.y
                        };
                        const dot = AB.x * CB.x + AB.y * CB.y;
                        const m1 = Math.hypot(AB.x, AB.y), m2 = Math.hypot(CB.x, CB.y);
                        if (m1 === 0 || m2 === 0) return 0;
                        return Math.acos(Math.min(1, Math.max(-1, dot / (m1 * m2)))) * 180 / Math.PI;
                    }
                    const a = angle(hip, knee, ankle);
                    if (a <= 95 && stage !== "down") setStage("down");
                    if (a >= 160 && stage === "down") {
                        setReps((r)=>r + 1);
                        setStage("up");
                    }
                }
            });
            camera = new mpCamera.Camera(videoRef.current, {
                onFrame: async ()=>await pose.send({
                        image: videoRef.current
                    }),
                width: 640,
                height: 480
            });
            await camera.start();
        }
        init();
        return ()=>{
            if (camera) camera.stop();
        };
    }, [
        stage
    ]);
    // Draw circular progress
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useEffect"])(()=>{
        const canvas = progressRef.current;
        const ctx = canvas.getContext("2d");
        const size = 150; // Circle size
        canvas.width = size;
        canvas.height = size;
        const draw = ()=>{
            ctx.clearRect(0, 0, size, size);
            // Background circle
            ctx.beginPath();
            ctx.arc(size / 2, size / 2, size / 2 - 10, 0, 2 * Math.PI);
            ctx.strokeStyle = "#eee";
            ctx.lineWidth = 10;
            ctx.stroke();
            // Progress arc
            const progress = Math.min(reps / targetReps, 1);
            ctx.beginPath();
            ctx.arc(size / 2, size / 2, size / 2 - 10, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * progress);
            ctx.strokeStyle = "#28a745";
            ctx.lineWidth = 10;
            ctx.stroke();
            // Reps text
            ctx.font = "24px Arial";
            ctx.fillStyle = "#333";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(`${reps}/${targetReps}`, size / 2, size / 2);
        };
        draw();
    }, [
        reps
    ]);
    // Fetch sessions every 5s
    (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react__$5b$external$5d$__$28$react$2c$__cjs$29$__["useEffect"])(()=>{
        const intervalId = setInterval(async ()=>{
            try {
                const response = await fetch("http://127.0.0.1:8000/workout/sessions");
                const data = await response.json();
                setSessions(data.sessions || []);
            } catch (err) {
                console.error(err);
            }
        }, 5000);
        return ()=>clearInterval(intervalId);
    }, []);
    // Save session
    async function saveSession() {
        try {
            await fetch("http://127.0.0.1:8000/workout/sessions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    user_id: userId,
                    reps,
                    score: 0,
                    timestamp: new Date().toISOString()
                })
            });
            setReps(0);
            alert("Workout session saved!");
        } catch (err) {
            console.error(err);
            alert("Failed to save session.");
        }
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
        style: {
            padding: 20,
            fontFamily: "Arial, sans-serif"
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("h2", {
                style: {
                    textAlign: "center"
                },
                children: "Workout — Squat Counter"
            }, void 0, false, {
                fileName: "[project]/frontend/pages/workout.js",
                lineNumber: 177,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    position: "relative",
                    width: 640,
                    margin: "0 auto"
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("video", {
                        ref: videoRef,
                        style: {
                            width: "100%",
                            transform: "scaleX(-1)",
                            borderRadius: 10
                        },
                        autoPlay: true,
                        playsInline: true
                    }, void 0, false, {
                        fileName: "[project]/frontend/pages/workout.js",
                        lineNumber: 180,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("canvas", {
                        ref: canvasRef,
                        style: {
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            borderRadius: 10
                        }
                    }, void 0, false, {
                        fileName: "[project]/frontend/pages/workout.js",
                        lineNumber: 186,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("canvas", {
                        ref: progressRef,
                        style: {
                            position: "absolute",
                            top: 10,
                            right: 10,
                            width: 150,
                            height: 150
                        }
                    }, void 0, false, {
                        fileName: "[project]/frontend/pages/workout.js",
                        lineNumber: 196,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/frontend/pages/workout.js",
                lineNumber: 179,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    textAlign: "center",
                    marginTop: 15
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        style: {
                            fontSize: 48,
                            fontWeight: "bold",
                            color: "#007BFF"
                        },
                        children: [
                            "Reps: ",
                            reps
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/pages/workout.js",
                        lineNumber: 209,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        style: {
                            fontSize: 24,
                            color: stage === "up" ? "green" : "red",
                            marginTop: 5
                        },
                        children: [
                            "Stage: ",
                            stage.toUpperCase()
                        ]
                    }, void 0, true, {
                        fileName: "[project]/frontend/pages/workout.js",
                        lineNumber: 218,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("button", {
                        onClick: saveSession,
                        style: {
                            marginTop: 20,
                            padding: "12px 30px",
                            fontSize: 18,
                            backgroundColor: "#28a745",
                            color: "#fff",
                            border: "none",
                            borderRadius: 8,
                            cursor: "pointer"
                        },
                        children: "Finish Workout"
                    }, void 0, false, {
                        fileName: "[project]/frontend/pages/workout.js",
                        lineNumber: 227,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/frontend/pages/workout.js",
                lineNumber: 208,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("h3", {
                style: {
                    marginTop: 40
                },
                children: "Session History (Auto-Refresh)"
            }, void 0, false, {
                fileName: "[project]/frontend/pages/workout.js",
                lineNumber: 244,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                style: {
                    maxHeight: 200,
                    overflowY: "auto",
                    border: "1px solid #ddd",
                    borderRadius: 8,
                    padding: 10
                },
                children: sessions.map((s, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("div", {
                        style: {
                            backgroundColor: idx === sessions.length - 1 ? "#e0ffe0" : "transparent",
                            padding: 5,
                            borderRadius: 5
                        },
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("p", {
                            style: {
                                margin: 0
                            },
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("b", {
                                    children: "User:"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/pages/workout.js",
                                    lineNumber: 265,
                                    columnNumber: 15
                                }, this),
                                " ",
                                s.user_id,
                                " | ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("b", {
                                    children: "Reps:"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/pages/workout.js",
                                    lineNumber: 265,
                                    columnNumber: 42
                                }, this),
                                " ",
                                s.reps,
                                " | ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("b", {
                                    children: "Score:"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/pages/workout.js",
                                    lineNumber: 265,
                                    columnNumber: 66
                                }, this),
                                " ",
                                s.score,
                                " | ",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$externals$5d2f$react$2f$jsx$2d$dev$2d$runtime__$5b$external$5d$__$28$react$2f$jsx$2d$dev$2d$runtime$2c$__cjs$29$__["jsxDEV"])("b", {
                                    children: "Date:"
                                }, void 0, false, {
                                    fileName: "[project]/frontend/pages/workout.js",
                                    lineNumber: 266,
                                    columnNumber: 27
                                }, this),
                                " ",
                                s.timestamp
                            ]
                        }, void 0, true, {
                            fileName: "[project]/frontend/pages/workout.js",
                            lineNumber: 264,
                            columnNumber: 13
                        }, this)
                    }, idx, false, {
                        fileName: "[project]/frontend/pages/workout.js",
                        lineNumber: 255,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/frontend/pages/workout.js",
                lineNumber: 245,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/frontend/pages/workout.js",
        lineNumber: 176,
        columnNumber: 5
    }, this);
}
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__5683272e._.js.map