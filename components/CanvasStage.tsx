import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Stage, Layer, Rect, Transformer, Text, Group, Line, Image as KonvaImage, Circle, Path } from 'react-konva';
import { Shape, ToolMode, ShapeType, CalibrationData, DrawMode } from '../types';
import { RotateCw, Camera, Eraser, Maximize } from 'lucide-react';

interface CanvasStageProps {
    shapes: Shape[];
    setShapes: React.Dispatch<React.SetStateAction<Shape[]>>;
    tool: ToolMode;
    drawMode: DrawMode;
    activeShapeType: ShapeType;
    activeTab: string;
    bgImage: string | null;
    scaleData: CalibrationData;
    setScaleData: (d: CalibrationData) => void;
    onCalibrateFinish: (pixels: number) => void;
    onSelectShapeId: (id: string | null) => void;
    hiddenGroups: string[];
    onRequestUpload: () => void;
    setTool: (t: ToolMode) => void;

    results: any;
    forceShowAll?: boolean;
    snapshotTrigger?: number;
    onSnapshotCaptured?: (data: string) => void;
    onValidateShapeCreation?: (areaM2: number) => boolean; // NEW PROP
}

const CanvasStage: React.FC<CanvasStageProps> = ({
    shapes, setShapes, tool, drawMode, setTool, activeShapeType, activeTab, bgImage, scaleData, onCalibrateFinish, onSelectShapeId, hiddenGroups, results,
    forceShowAll, snapshotTrigger, onSnapshotCaptured, onValidateShapeCreation // Destructuring here
}) => {
    const stageRef = useRef<any>(null);
    const contentGroupRef = useRef<any>(null); // Reference to the rotated group
    const containerRef = useRef<HTMLDivElement>(null);

    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);

    // View Transformations
    const [stageScale, setStageScale] = useState(1);
    const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
    const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
    const [isMiddlePanning, setIsMiddlePanning] = useState(false);

    // Drawing & Measurement
    const [currentPoints, setCurrentPoints] = useState<number[]>([]);
    const [mousePos, setMousePos] = useState<{ x: number, y: number } | null>(null);
    const [frozenMeasurement, setFrozenMeasurement] = useState<{ points: number[], type: 'line' | 'area', value: string } | null>(null);

    // Auto-Fit State
    const hasAutoFittedRef = useRef(false);

    useEffect(() => {
        console.log("CanvasStage: bgImage prop changed.", bgImage ? `Length: ${bgImage.length}` : "Null");
        if (bgImage) {
            hasAutoFittedRef.current = false; // Reset auto-fit flag
            const img = new Image();
            img.src = bgImage;
            img.onload = () => {
                console.log("CanvasStage: Image Loaded Successfully", img.width, img.height);
                setImageObj(img);
            };
            img.onerror = (e) => console.error("CanvasStage: Image Load Error", e);
            // Reset rotation on new image
            setRotation(0);
        }
    }, [bgImage]);

    // --- AUTO FIT TO SCREEN ---
    useEffect(() => {
        if (imageObj && dimensions.width > 0 && dimensions.height > 0 && !hasAutoFittedRef.current) {
            console.log("CanvasStage: Auto-fitting to screen...");
            handleFitToScreen();
            hasAutoFittedRef.current = true;
        }
    }); // Intentionally missing deps to run when things change, but guarded by Ref

    // --- SNAPSHOT TRIGGER ---
    useEffect(() => {
        if (snapshotTrigger && onSnapshotCaptured && stageRef.current) {
            // Wait for render cycle to ensure forceShowAll is applied
            setTimeout(() => {
                try {
                    const dataUrl = stageRef.current.toDataURL({ pixelRatio: 2 });
                    onSnapshotCaptured(dataUrl);
                } catch (e) {
                    console.error("Snapshot failed", e);
                }
            }, 200);
        }
    }, [snapshotTrigger]);

    // --- RESIZE OBSERVER ---
    useEffect(() => {
        if (!containerRef.current) return;

        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setDimensions({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height,
                });
                console.log("CanvasStage: ResizeObserver", entry.contentRect.width, entry.contentRect.height);
            }
        });

        if (containerRef.current) {
            const { width, height } = containerRef.current.getBoundingClientRect();
            if (width > 0 && height > 0) {
                setDimensions({ width, height });
                console.log("CanvasStage: Initial Measure", width, height);
            }
        }

        resizeObserver.observe(containerRef.current);

        return () => {
            resizeObserver.disconnect();
        };
    }, [bgImage]);

    // --- KEYBOARD HANDLERS (Esc & Enter) ---
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setCurrentPoints([]);
                setFrozenMeasurement(null);
            }
            if (e.key === 'Enter') {
                // Finish current drawing if possible
                if (tool === 'pen' && currentPoints.length >= 4) {
                    finishShape();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentPoints, tool]);

    // --- Visibility & Sorting Logic ---
    const getShapeGroup = (type: string) => {
        if (['garage', 'standard', 'high_ceiling', 'superior', 'kitchen', 'bathroom', 'lavabo'].includes(type)) return 'construction';
        if (type.startsWith('facade_')) return 'facade';
        if (type.startsWith('roof_')) return 'roof';
        if (type.startsWith('frame_')) return 'frames';
        if (['terrain', 'retaining_wall', 'wall', 'gate', 'pool', 'deck', 'garden', 'porcelain_floor', 'sidewalk', 'grass'].includes(type)) return 'exterior';
        return 'other';
    };

    const isShapeVisible = (shape: Shape) => {
        // 1. Boards Strict Visibility
        if (shape.type === 'project_board') return forceShowAll ? true : activeTab === 'projetos';
        if (shape.type === 'extras_board') return forceShowAll ? true : activeTab === 'extras';

        const group = getShapeGroup(shape.type);

        // SNAPSHOT OVERRIDE
        if (forceShowAll) return true;

        // 2. Exterior Items Strict Visibility (Only in Exterior Tab)
        if (group === 'exterior' && activeTab !== 'exterior') return false;

        // 3. Sidebar Hidden Groups
        if (hiddenGroups.includes(group)) return false;

        return true;
    };

    // Sort shapes for proper layering:
    // 1. Terrain/Floors (Bottom)
    // 2. Retaining Walls (Middle - Thick)
    // 3. Walls (Top - Thin)
    // 4. Construction
    // 5. Icons (Topmost)
    const sortedShapes = useMemo(() => {
        return [...shapes].sort((a, b) => {
            const score = (s: Shape) => {
                if (s.drawMode === 'icon') return 100;
                if (s.type === 'wall') return 50;
                if (s.type === 'retaining_wall') return 40;
                if (['terrain', 'grass', 'floor', 'sidewalk'].some(t => s.type.includes(t))) return 10;
                return 20; // Standard construction
            };
            return score(a) - score(b);
        });
    }, [shapes]);


    // --- EXTRAS BOARD ---
    // Calculates items to show on the Extras board
    const getExtrasBoardItems = () => {
        const { breakdown } = results;
        // Now 'extras' category includes both projects and optional extras
        const extras = breakdown.filter(b => b.category === 'extras');

        return extras.map(e => ({
            label: e.id, // We pass ID here because the rendering logic maps ID -> Label. Or we can pass e.label directly?
            // The rendering logic does: items.map(item => getLabel(item))
            // getLabel uses the ID map. So we should return the IDs.
            // BUT wait, 'breakdown' items have { id, label, value }.
            // The 'getLabel' map in CanvasStage lines 519+ expects keys like 'topography', 'solar', etc.
            // My breakdown IDs in useOdecamLogic matches these keys ('topography', 'architectural', etc.).
            // So I should return e.id.
            id: e.id
        })).map(e => e.id); // Return array of strings (ids)
    };

    const extrasBoardItems = getExtrasBoardItems();
    // --- Coordinate Helpers ---
    const getRelativePointerPosition = () => {
        const node = contentGroupRef.current;
        if (!node) return null;
        const transform = node.getAbsoluteTransform().copy();
        transform.invert();
        const pos = node.getStage().getPointerPosition();
        return transform.point(pos);
    };

    const getSnapPoint = (pos: { x: number, y: number }) => {
        const threshold = 15 / stageScale;

        // Snap to Start Point (Polygon Closure)
        if ((tool === 'pen' && drawMode === 'polygon' && currentPoints.length >= 2) || (tool === 'measure' && currentPoints.length >= 2)) {
            const startX = currentPoints[0];
            const startY = currentPoints[1];
            const dist = Math.sqrt(Math.pow(pos.x - startX, 2) + Math.pow(pos.y - startY, 2));
            if (dist < threshold) {
                return { x: startX, y: startY, isSnapped: true, snapType: 'start' };
            }
        }

        // Snap to Other Shapes
        for (const shape of shapes) {
            if (!isShapeVisible(shape)) continue;
            if (shape.drawMode === 'icon') continue;
            for (let i = 0; i < shape.points.length; i += 2) {
                const sx = shape.points[i];
                const sy = shape.points[i + 1];
                const dist = Math.sqrt(Math.pow(pos.x - sx, 2) + Math.pow(pos.y - sy, 2));
                if (dist < threshold) {
                    return { x: sx, y: sy, isSnapped: true, snapType: 'neighbor' };
                }
            }
        }

        return { x: pos.x, y: pos.y, isSnapped: false, snapType: 'none' };
    };

    // --- Mouse Handlers ---
    const handleWheel = (e: any) => {
        e.evt.preventDefault();
        const scaleBy = 1.1;
        const stage = stageRef.current;
        const oldScale = stage.scaleX();
        const pointer = stage.getPointerPosition();
        const mousePointTo = { x: (pointer.x - stage.x()) / oldScale, y: (pointer.y - stage.y()) / oldScale };
        const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;
        if (newScale < 0.1 || newScale > 20) return;
        setStageScale(newScale);
        setStagePos({ x: pointer.x - mousePointTo.x * newScale, y: pointer.y - mousePointTo.y * newScale });
    };

    const handleMouseDown = (e: any) => {
        if (e.evt.button === 1) {
            setIsMiddlePanning(true);
            return;
        }
    };

    const handleMouseMove = (e: any) => {
        if (isMiddlePanning) {
            setStagePos({ x: stagePos.x + e.evt.movementX, y: stagePos.y + e.evt.movementY });
            return;
        }
        const pos = getRelativePointerPosition();
        if (!pos) return;
        setMousePos(pos);
    };

    const handleMouseUp = () => {
        if (isMiddlePanning) setIsMiddlePanning(false);
    };

    const finishShape = () => {
        if (currentPoints.length < 4) return; // Need at least 2 points (x,y, x,y)

        // VALIDATION
        if (onValidateShapeCreation) {
            let metricVal = 0;
            if (drawMode === 'polygon') {
                metricVal = calculatePolyArea(currentPoints);
            } else {
                metricVal = calculateLineDist(currentPoints);
                // Lines (m) cost less than Area (m2), but let's pass the raw number 
                // and let App.tsx decide or just approximate. 
                // Actually App.tsx treats input as "Area" for cost check (x2000). 
                // For walls (linear), cost is per meter (Linear * Height * Cost). 
                // A 10m wall costs ~ 10 * 3 * 150 = 4500. 
                // 10m2 floor costs ~ 10 * 2000 = 20000. 
                // Passing "10" as "10" is fine, the cost check is rough check for >100k. 
                // 100m wall => 300m2 => 100k+ cost. 
                // So passing linear meters is "safe" (underestimates cost, less annoying).
            }

            if (!onValidateShapeCreation(metricVal)) {
                setCurrentPoints([]); // Reset if cancelled
                return;
            }
        }

        const id = `shape-${Date.now()}`;
        setShapes([...shapes, {
            id,
            type: activeShapeType,
            drawMode: drawMode,
            points: currentPoints,
            label: activeShapeType,
            width: 0, height: 0,
            hasSlab: ['standard', 'high_ceiling', 'superior'].includes(activeShapeType) ? true : false
        }]);
        setCurrentPoints([]);
    };

    const handleStageClick = (e: any) => {
        console.log("Canvas Clicked. Tool:", tool, "BgImage:", !!bgImage, "MiddlePan:", isMiddlePanning);

        if (!bgImage) return;
        if (isMiddlePanning) return;

        if (tool === 'select' || tool === 'pan') {
            if (e.target === e.target.getStage() || e.target.name() === 'bg-image') {
                setSelectedId(null);
                onSelectShapeId(null);
                setFrozenMeasurement(null);
            }
            return;
        }

        const rawPos = getRelativePointerPosition();
        if (!rawPos) {
            console.log("Could not get relative pointer position");
            return;
        }
        const { x, y, isSnapped, snapType } = getSnapPoint(rawPos);
        console.log("Click Pos:", x, y, "Snapped:", isSnapped);

        // 1. Icon Stamp
        if (tool === 'icon_stamp') {
            // Limit Earthwork to 1
            if (activeShapeType === 'earthwork' && shapes.some(s => s.type === 'earthwork')) {
                alert("Apenas uma Movimentação de Terra é permitida.");
                return;
            }

            // VALIDATION (Icons have 0 area, but cost tokens to create)
            // Pass 0 as area, but the token check in App.tsx (userTokens <= 0) will still fire.
            // App.tsx logic: if (tokens <= 0) alert & return false.
            if (onValidateShapeCreation && !onValidateShapeCreation(0)) {
                return;
            }

            const id = `icon-${Date.now()}`;
            setShapes([...shapes, {
                id, type: activeShapeType, drawMode: 'icon', points: [x, y], label: activeShapeType, width: 0, height: 0
            }]);
            return;
        }

        // 2. Calibration
        if (tool === 'scale') {
            console.log("Scale Tool Active. Current Points:", currentPoints.length);
            if (currentPoints.length === 0) {
                console.log("Setting First Point");
                setCurrentPoints([x, y]);
            } else {
                console.log("Setting Second Point & Finishing");
                const p1 = { x: currentPoints[0], y: currentPoints[1] };
                const p2 = { x, y };
                const distPx = Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
                if (distPx > 5) onCalibrateFinish(distPx);
                setCurrentPoints([]);
            }
            return;
        }

        // 3. Measurement
        if (tool === 'measure') {
            setFrozenMeasurement(null);
            if (isSnapped && snapType === 'start' && currentPoints.length >= 4) {
                const finalPoints = [...currentPoints];
                const area = calculatePolyArea(finalPoints);
                setFrozenMeasurement({ points: finalPoints, type: 'area', value: `${area.toFixed(2)}m²` });
                setCurrentPoints([]);
                return;
            }
            setCurrentPoints([...currentPoints, x, y]);
            return;
        }

        // 4. Drawing (Pen)
        if (tool === 'pen') {
            // Polygon Mode (Closed Shape)
            if (drawMode === 'polygon') {
                if (isSnapped && snapType === 'start' && currentPoints.length >= 6) {
                    finishShape(); // Close polygon
                    return;
                }
                setCurrentPoints([...currentPoints, x, y]);
            }
            // Line Mode (Polyline - Open Shape)
            else if (drawMode === 'line') {
                // Just add points continuously. 
                // User must DblClick or hit Enter to finish.
                setCurrentPoints([...currentPoints, x, y]);
            }
        }
    };

    const handleStageDblClick = (e: any) => {
        // Finish line drawing on double click
        if (tool === 'pen' && drawMode === 'line' && currentPoints.length >= 4) {
            finishShape();
        }
    };

    // --- Calculations ---
    const calculatePolyArea = (points: number[]) => {
        let area = 0;
        for (let i = 0; i < points.length; i += 2) {
            const x1 = points[i];
            const y1 = points[i + 1];
            const x2 = points[(i + 2) % points.length];
            const y2 = points[(i + 3) % points.length];
            area += (x1 * y2) - (x2 * y1);
        }
        return Math.abs(area / 2) / (scaleData.scale * scaleData.scale);
    };

    const calculateLineDist = (points: number[]) => {
        let len = 0;
        for (let i = 0; i < points.length - 2; i += 2) {
            const dx = points[i + 2] - points[i];
            const dy = points[i + 3] - points[i + 1];
            len += Math.sqrt(dx * dx + dy * dy);
        }
        return len / scaleData.scale;
    };

    const calculateMetricDisplay = (shape: Shape) => {
        if (shape.drawMode === 'icon') return '';

        if (shape.overrideValue !== undefined && shape.overrideValue > 0) {
            return shape.drawMode === 'line'
                ? `${shape.overrideValue.toFixed(2)}m`
                : `${shape.overrideValue.toFixed(2)}m²`;
        }

        if (shape.drawMode === 'line') {
            const dist = calculateLineDist(shape.points);
            return `${dist.toFixed(2)}m`;
        } else {
            const area = calculatePolyArea(shape.points);
            return `${area.toFixed(2)}m²`;
        }
    };

    const getDynamicMeasureText = () => {
        if (currentPoints.length === 0) return '';
        let pointsToCalc = [...currentPoints];
        if (mousePos) pointsToCalc = [...pointsToCalc, mousePos.x, mousePos.y];

        const snapInfo = mousePos ? getSnapPoint(mousePos) : { isSnapped: false, snapType: 'none' };

        if (drawMode === 'polygon' && mousePos && snapInfo.isSnapped && snapInfo.snapType === 'start' && currentPoints.length >= 4) {
            const area = calculatePolyArea(currentPoints);
            return `Área: ${area.toFixed(2)}m²`;
        }

        // Accumulate length for Lines
        const dist = calculateLineDist(pointsToCalc);
        return `${dist.toFixed(2)}m`;
    };

    // --- Styles & Rendering ---
    const getShapeColor = (type: string) => {
        const group = getShapeGroup(type);

        if (group === 'construction' && activeTab !== 'casa') return '#52525b';

        // Icons
        if (type === 'kitchen') return '#f97316';
        if (type === 'bathroom') return '#3b82f6';
        if (type === 'lavabo') return '#06b6d4';

        // Construction
        if (type === 'garage') return '#06b6d4';
        if (type === 'standard') return '#10b981';
        if (type === 'high_ceiling') return '#a855f7';
        if (type === 'superior') return '#f97316';

        // Roofs
        if (type.startsWith('roof')) return '#eab308';

        // Facade & Frames
        if (type.startsWith('facade')) return '#ec4899';
        if (type.startsWith('frame')) return '#3b82f6';

        // Exterior
        if (type === 'terrain') return '#fde047';
        if (type === 'retaining_wall') return '#7f1d1d'; // Dark Red/Brown for Arrimo
        if (type === 'wall') return '#f97316'; // Orange for Boundary
        if (type === 'gate') return '#14b8a6';
        if (type === 'pool') return '#0ea5e9';
        if (type === 'deck') return '#d97706';
        if (type === 'porcelain_floor') return '#94a3b8';
        if (type === 'sidewalk') return '#71717a';
        if (type === 'grass') return '#84cc16';

        return '#22c55e';
    };

    // Rotation Helpers
    let groupOffsetX = 0;
    let groupOffsetY = 0;
    if (imageObj) {
        if (rotation === 90) { groupOffsetX = imageObj.height; }
        if (rotation === 180) { groupOffsetX = imageObj.width; groupOffsetY = imageObj.height; }
        if (rotation === 270) { groupOffsetY = imageObj.width; }
    }

    const handleRotate = () => setRotation(prev => (prev + 90) % 360);

    // Fit Image to Screen Logic
    const handleFitToScreen = () => {
        if (!imageObj || dimensions.width === 0 || dimensions.height === 0) return;

        // Determine effective image dimensions based on rotation
        // If 90 or 270 deg, width/height are swapped for checks
        const isRotated90 = rotation === 90 || rotation === 270;
        const imgW = isRotated90 ? imageObj.height : imageObj.width;
        const imgH = isRotated90 ? imageObj.width : imageObj.height;

        // Calculate Scale to Fit (with 5% margin)
        const scaleX = (dimensions.width * 0.95) / imgW;
        const scaleY = (dimensions.height * 0.95) / imgH;
        const newScale = Math.min(scaleX, scaleY);

        setStageScale(newScale);

        // Center Position
        const centerX = (dimensions.width - imgW * newScale) / 2;
        const centerY = (dimensions.height - imgH * newScale) / 2;

        setStagePos({ x: centerX, y: centerY });
    };

    const handleSnapshot = () => {
        if (stageRef.current) {
            const dataUrl = stageRef.current.toDataURL({ pixelRatio: 2 });
            const link = document.createElement('a');
            link.download = 'odecam-projeto.png';
            link.href = dataUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    let cursorStyle = 'default';
    if (isMiddlePanning || tool === 'pan') cursorStyle = 'grabbing';
    else if (tool === 'select') cursorStyle = 'default';
    else cursorStyle = 'crosshair';

    if (!bgImage) return <div ref={containerRef} className="flex-1 bg-[#09090b]" />;

    return (
        <div className="w-full h-full bg-[#09090b] relative overflow-hidden" style={{ cursor: cursorStyle }} ref={containerRef}>

            {/* HUD Controls */}
            <div className="absolute top-4 left-4 z-50 flex flex-col gap-2">
                <button
                    onClick={handleFitToScreen}
                    title="Encaixar na Tela"
                    className="w-10 h-10 bg-zinc-800/80 backdrop-blur text-zinc-300 hover:text-white rounded-lg border border-zinc-700 shadow-lg flex items-center justify-center transition-all"
                >
                    <Maximize size={20} />
                </button>
                <button onClick={handleRotate} title="Girar" className="w-10 h-10 bg-zinc-800/80 backdrop-blur text-zinc-300 hover:text-white rounded-lg border border-zinc-700 shadow-lg flex items-center justify-center transition-all">
                    <RotateCw size={20} />
                </button>
                <button onClick={handleSnapshot} title="Print" className="w-10 h-10 bg-zinc-800/80 backdrop-blur text-zinc-300 hover:text-white rounded-lg border border-zinc-700 shadow-lg flex items-center justify-center transition-all">
                    <Camera size={20} />
                </button>
            </div>

            {/* Helper Text for Line Drawing */}
            {tool === 'pen' && drawMode === 'line' && currentPoints.length > 0 && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 bg-black/60 backdrop-blur px-4 py-2 rounded-full text-xs text-white border border-white/10 pointer-events-none">
                    Duplo clique ou Enter para finalizar a linha
                </div>
            )}

            {/* Helper Text for Scale Calibration */}
            {tool === 'scale' && (
                <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-50 bg-amber-500/90 backdrop-blur px-6 py-3 rounded-full text-sm text-black font-bold shadow-xl animate-bounce pointer-events-none">
                    {currentPoints.length === 0 ? "📍 Calibre a Escala: Clique no PRIMEIRO ponto" : "📍 Calibre a Escala: Clique no SEGUNDO ponto"}
                </div>
            )}

            <Stage
                width={dimensions.width || 100}
                height={dimensions.height || 100}
                scaleX={stageScale}
                scaleY={stageScale}
                x={stagePos.x}
                y={stagePos.y}
                onWheel={handleWheel}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onClick={handleStageClick}
                onTap={handleStageClick}
                onDblClick={handleStageDblClick}
                ref={stageRef}
            >
                <Layer>
                    <Group rotation={rotation} x={groupOffsetX} y={groupOffsetY} ref={contentGroupRef}>
                        {imageObj && (
                            <>
                                {/* White Background for Transparent PDFs */}
                                <Rect width={imageObj.width} height={imageObj.height} fill="white" />
                                <KonvaImage name="bg-image" image={imageObj} opacity={0.9} />
                            </>
                        )}

                        {sortedShapes.filter(isShapeVisible).map((shape) => {
                            const isSelected = selectedId === shape.id;
                            const color = getShapeColor(shape.type);

                            if (shape.drawMode === 'icon') {
                                // --- BOARDS (Projects/Extras) ---
                                if (shape.type === 'project_board' || shape.type === 'extras_board') {
                                    // Merged Logic: Both boards appear in 'extras' tab
                                    if (shape.type === 'project_board' && activeTab !== 'extras') return null;
                                    if (shape.type === 'extras_board' && activeTab !== 'extras') return null;

                                    const isProject = shape.type === 'project_board';
                                    const title = isProject ? 'PROJETOS' : 'EXTRAS';

                                    // FORCE LIVE ITEMS FOR EXTRAS BOARD
                                    // This ensures that when projects are added (which are now extras), they appear here.
                                    // For project_board (legacy), we leave it as shape.data.items, but it might be empty if user uses extras.
                                    const items = (shape.type === 'extras_board') ? extrasBoardItems : (shape.data?.items || []);

                                    const bgColor = isProject ? '#18181b' : '#18181b'; // Zinc-900
                                    const headerColor = isProject ? '#3b82f6' : '#f59e0b'; // Blue / Amber

                                    // Item Label Map
                                    const getLabel = (key: string) => {
                                        const map: any = {
                                            // Projects
                                            'topography': 'Topografia', 'architectural': 'Arquitetônico',
                                            'interiors': 'Interiores', 'sondagem': 'Sondagem',
                                            'engineering': 'Projetos de Engenharia', 'legal_fees': 'Taxas Legais',
                                            'bank_eng': 'Eng. Banco',
                                            // Extras
                                            'solar': 'Aquec. Solar', 'photovoltaic': 'Fotovoltaica',
                                            'ac': 'Ar Condicionado',
                                            'pool_heating': 'Aquec. Piscina', 'landscaping': 'Paisagismo',
                                            'cleaning': 'Limpeza Final', 'documentation': 'Documentação',
                                            'work_engineer': 'Engenheiro de Obra'
                                        };
                                        return map[key] || key;
                                    };

                                    const width = 200 / stageScale;
                                    const itemHeight = 24 / stageScale;
                                    const headerHeight = 32 / stageScale;
                                    const padding = 10 / stageScale;
                                    const totalHeight = headerHeight + (items.length * itemHeight) + (padding * 2);

                                    return (
                                        <Group
                                            key={shape.id}
                                            id={shape.id}
                                            x={shape.points[0]}
                                            y={shape.points[1]}
                                            draggable={tool === 'select'}
                                            rotation={-rotation} // Counter-rotate to stay upright
                                            onClick={() => { setSelectedId(shape.id); onSelectShapeId(shape.id); }}
                                            onDragEnd={(e) => {
                                                const newX = e.target.x();
                                                const newY = e.target.y();
                                                setShapes(prev => prev.map(s => s.id === shape.id ? { ...s, points: [newX, newY] } : s));
                                            }}
                                        >
                                            {/* Card Shadow */}
                                            <Rect width={width} height={totalHeight} fill="#00000040" cornerRadius={8 / stageScale} offsetX={-4 / stageScale} offsetY={-4 / stageScale} />

                                            {/* Card Background */}
                                            <Rect width={width} height={totalHeight} fill={bgColor} stroke={isSelected ? headerColor : '#3f3f46'} strokeWidth={2 / stageScale} cornerRadius={8 / stageScale} />

                                            {/* Header */}
                                            <Rect width={width} height={headerHeight} fill={headerColor} cornerRadius={[8 / stageScale, 8 / stageScale, 0, 0]} />
                                            <Text text={title} fill="white" fontStyle="bold" fontSize={14 / stageScale} x={padding} y={padding} width={width - padding * 2} />

                                            {/* List Items */}
                                            {items.length === 0 ? (
                                                <Text text="Nenhum item selecionado" fill="#71717a" fontSize={12 / stageScale} x={padding} y={headerHeight + padding} />
                                            ) : (
                                                items.map((item, i) => (
                                                    <Group key={item} x={padding} y={headerHeight + padding + (i * itemHeight)}>
                                                        <Circle radius={3 / stageScale} fill={headerColor} y={itemHeight / 2} />
                                                        <Text text={getLabel(item)} fill="#e4e4e7" fontSize={12 / stageScale} x={12 / stageScale} y={2 / stageScale} />
                                                    </Group>
                                                ))
                                            )}

                                            {isSelected && <Rect width={width} height={totalHeight} stroke={headerColor} strokeWidth={2 / stageScale} cornerRadius={8 / stageScale} dash={[4, 4]} />}
                                        </Group>
                                    );
                                }

                                // Fixed World Size Logic
                                // Default roughly to 0.39m radius (~78cm diameter) - 10% larger
                                // Use scaleData.scale (pixels per meter) if valid, else fallback
                                const pxPerMeter = scaleData.scale > 0 ? scaleData.scale : 50;
                                const radius = 0.39 * pxPerMeter;
                                const fontSize = 0.44 * pxPerMeter; // Scale font slightly too
                                const stroke = 0.05 * pxPerMeter;

                                // Special Case: Earthwork (Tractor) - No Circle, Double Size
                                if (shape.type === 'earthwork') {
                                    const tractorSize = fontSize * 2.5;
                                    return (
                                        <Group
                                            key={shape.id}
                                            id={shape.id}
                                            x={shape.points[0]}
                                            y={shape.points[1]}
                                            draggable={tool === 'select'}
                                            onClick={(e) => {
                                                e.cancelBubble = true;
                                                setSelectedId(shape.id);
                                                onSelectShapeId(shape.id);
                                            }}
                                            onDragEnd={(e) => {
                                                const newX = e.target.x();
                                                const newY = e.target.y();
                                                setShapes(prev => prev.map(s => s.id === shape.id ? { ...s, points: [newX, newY] } : s));
                                            }}
                                        >
                                            <Text
                                                text="🚜"
                                                fontSize={tractorSize}
                                                offsetX={tractorSize / 2}
                                                offsetY={tractorSize / 2}
                                                align="center"
                                                verticalAlign="middle"
                                                shadowColor="black"
                                                shadowBlur={4}
                                                shadowOpacity={0.3}
                                            />
                                            {isSelected && (
                                                <Circle
                                                    radius={tractorSize / 1.5}
                                                    stroke="#22c55e"
                                                    strokeWidth={2 / stageScale}
                                                    dash={[4, 4]}
                                                />
                                            )}
                                        </Group>
                                    );
                                }

                                // --- STANDARD ICONS ---
                                const letter = shape.type === 'kitchen' ? 'C' : shape.type === 'bathroom' ? 'B' : 'L';

                                return (
                                    <Group
                                        key={shape.id}
                                        id={shape.id}
                                        x={shape.points[0]}
                                        y={shape.points[1]}
                                        draggable={tool === 'select'}
                                        onClick={() => { setSelectedId(shape.id); onSelectShapeId(shape.id); }}
                                        onDragEnd={(e) => {
                                            const newX = e.target.x();
                                            const newY = e.target.y();
                                            setShapes(prev => prev.map(s => s.id === shape.id ? { ...s, points: [newX, newY] } : s));
                                        }}
                                    >
                                        <Circle radius={radius} fill={color} stroke="white" strokeWidth={stroke} shadowColor="black" shadowBlur={8} shadowOpacity={0.4} />
                                        <Text text={letter} fill="white" fontStyle="bold" fontSize={fontSize} offsetX={fontSize / 3} offsetY={fontSize / 2.5} rotation={-rotation} />
                                        {isSelected && <Circle radius={radius * 1.3} stroke={color} strokeWidth={stroke * 0.5} dash={[4, 2]} />}
                                    </Group>
                                );
                            }

                            const metric = calculateMetricDisplay(shape);

                            // --- REAL WORLD WIDTH CALCULATION ---
                            let strokeWidth = 4 / stageScale; // Default thin line for standard drawings
                            let isWall = false;

                            // Muro de Divisa: 15cm (0.15m)
                            if (shape.type === 'wall') {
                                strokeWidth = 0.15 * scaleData.scale; // Width in pixels = meters * pixelsPerMeter
                                isWall = true;
                            }
                            // Muro de Arrimo: 30cm (0.30m) - Thicker to show behind
                            else if (shape.type === 'retaining_wall') {
                                strokeWidth = 0.30 * scaleData.scale;
                                isWall = true;
                            }
                            // Default selection thickness
                            if (isSelected && !isWall) strokeWidth = 8 / stageScale;

                            // Center Calculation for Text
                            let centerX = 0, centerY = 0;
                            if (shape.points.length >= 4) {
                                let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
                                for (let i = 0; i < shape.points.length; i += 2) {
                                    const px = shape.points[i], py = shape.points[i + 1];
                                    if (px < minX) minX = px; if (px > maxX) maxX = px;
                                    if (py < minY) minY = py; if (py > maxY) maxY = py;
                                }
                                centerX = (minX + maxX) / 2;
                                centerY = (minY + maxY) / 2;
                            }

                            return (
                                <Group key={shape.id} id={shape.id} onClick={() => { setSelectedId(shape.id); onSelectShapeId(shape.id); }}>
                                    <Line
                                        points={shape.points}
                                        closed={shape.drawMode === 'polygon'}
                                        stroke={color}
                                        fill={shape.drawMode === 'polygon' ? color + '40' : undefined}
                                        strokeWidth={strokeWidth}
                                        lineCap="round"
                                        lineJoin="round"
                                        hitStrokeWidth={Math.max(20, strokeWidth)} // Easier selection for thin lines
                                        dash={isSelected ? [10, 10] : undefined}
                                    />
                                    {/* Text Label */}
                                    {shape.points.length >= 4 && (
                                        <Text
                                            x={centerX} y={centerY}
                                            text={metric}
                                            fill="white"
                                            fontSize={16 / stageScale}
                                            fontStyle="bold"
                                            shadowColor="black"
                                            shadowBlur={4}
                                            rotation={-rotation}
                                            offsetX={(metric.length * 8) / 2}
                                            offsetY={7}
                                        />
                                    )}
                                </Group>
                            );
                        })}

                        {tool === 'pen' && (
                            <>
                                {/* Current Active Line */}
                                <Line points={currentPoints} stroke="#00ffff" strokeWidth={4 / stageScale} shadowColor="#00ffff" shadowBlur={10} />
                                {/* Rubber Band Line */}
                                {mousePos && currentPoints.length > 0 && (
                                    <Line points={[currentPoints[currentPoints.length - 2], currentPoints[currentPoints.length - 1], mousePos.x, mousePos.y]} stroke="#00ffff" strokeWidth={2 / stageScale} dash={[4, 4]} />
                                )}
                                {/* Snap Indicator */}
                                {mousePos && getSnapPoint(mousePos).isSnapped && (
                                    <Circle
                                        x={getSnapPoint(mousePos).x} y={getSnapPoint(mousePos).y} radius={6 / stageScale}
                                        stroke={getSnapPoint(mousePos).snapType === 'start' ? '#ef4444' : '#22c55e'}
                                        strokeWidth={2 / stageScale} fill={getSnapPoint(mousePos).snapType === 'start' ? '#ef4444' : '#22c55e'}
                                    />
                                )}
                                {/* Dynamic Text Tooltip */}
                                {mousePos && currentPoints.length > 0 && (
                                    <Group x={mousePos.x + 15 / stageScale} y={mousePos.y + 15 / stageScale} rotation={-rotation}>
                                        <Rect width={80 / stageScale} height={25 / stageScale} fill="rgba(0,0,0,0.8)" cornerRadius={4 / stageScale} />
                                        <Text text={getDynamicMeasureText()} fill="#facc15" fontSize={14 / stageScale} padding={5 / stageScale} />
                                    </Group>
                                )}
                            </>
                        )}

                        {/* Scale/Measure Tools Rendering (Same as before) */}
                        {/* Scale/Measure Tools Rendering */}
                        {(tool === 'measure' || tool === 'scale') && (
                            <>
                                {/* Existing Points Line */}
                                <Line
                                    points={currentPoints}
                                    stroke={tool === 'scale' ? '#f59e0b' : '#facc15'}
                                    strokeWidth={(tool === 'scale' ? 5 : 3) / stageScale}
                                    dash={tool === 'measure' ? [10, 5] : undefined}
                                    shadowColor="black"
                                    shadowBlur={4}
                                />

                                {/* Rubber Band Line (Cursor) */}
                                {mousePos && currentPoints.length > 0 && (
                                    <>
                                        <Line
                                            points={[currentPoints[currentPoints.length - 2], currentPoints[currentPoints.length - 1], mousePos.x, mousePos.y]}
                                            stroke={tool === 'scale' ? '#f59e0b' : '#facc15'}
                                            strokeWidth={(tool === 'scale' ? 5 : 3) / stageScale}
                                            dash={tool === 'measure' ? [10, 5] : undefined}
                                            opacity={0.9}
                                            shadowColor="black"
                                            shadowBlur={4}
                                        />
                                        {tool === 'scale' && (
                                            <Group x={mousePos.x + 20 / stageScale} y={mousePos.y + 20 / stageScale} rotation={-rotation}>
                                                <Rect width={120 / stageScale} height={30 / stageScale} fill="#f59e0b" cornerRadius={6 / stageScale} shadowColor="black" shadowBlur={4} />
                                                <Text text="DEFINIR ESCALA" fill="#000" fontSize={12 / stageScale} fontStyle="bold" padding={8 / stageScale} align="center" width={120 / stageScale} />
                                            </Group>
                                        )}
                                    </>
                                )}
                            </>
                        )}

                        {frozenMeasurement && (
                            <Group>
                                <Line points={frozenMeasurement.points} closed={frozenMeasurement.type === 'area'} stroke="#facc15" strokeWidth={4 / stageScale} dash={[5, 5]} fill={frozenMeasurement.type === 'area' ? "#facc1520" : undefined} />
                                <Text x={frozenMeasurement.points[frozenMeasurement.points.length - 2]} y={frozenMeasurement.points[frozenMeasurement.points.length - 1]} text={frozenMeasurement.value} fill="#facc15" fontSize={18 / stageScale} fontStyle="bold" shadowColor="black" shadowBlur={4} rotation={-rotation} />
                            </Group>
                        )}
                    </Group>
                </Layer>
            </Stage>
        </div>
    );
};

export default CanvasStage;