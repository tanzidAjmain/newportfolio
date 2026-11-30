"use client";
import Image from "next/image";
import { IBM_Plex_Mono , BioRhyme} from "next/font/google";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import gsap from "gsap";
import Link from "next/link";
import { SplitText } from "gsap/all";

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bioRhyme = BioRhyme({
  variable: "--bio-rhyme",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export default function Home() {
  const [needsMotionPermission, setNeedsMotionPermission] = useState(false);
  const [dance, setDance] = useState("");
  const [motionUnavailable, setMotionUnavailable] = useState(false);
  const [showMotionButton, setShowMotionButton] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, time: 0 });
  const desktopPointer = useRef(false);
  const requestMotionRef = useRef<(() => Promise<boolean>) | null>(null);
  const buttonLoopRef = useRef<gsap.core.Animation | null>(null);

  const startWobble = (event: PointerEvent<HTMLImageElement>) => {
    if (!desktopPointer.current) return;
    const image = imageRef.current;
    if (!image) return;

    gsap.killTweensOf(image);
    pointerRef.current = { x: event.clientX, y: event.clientY, time: performance.now() };
  };

  const moveWobble = (event: PointerEvent<HTMLImageElement>) => {
    if (!desktopPointer.current) return;
    const image = imageRef.current;
    if (!image) return;

    const { x, y, time } = pointerRef.current;
    const now = performance.now();
    const elapsed = Math.max(now - time, 1);
    const velocityX = ((event.clientX - x) / elapsed) * 13;
    const velocityY = ((event.clientY - y) / elapsed) * 13;
    pointerRef.current = { x: event.clientX, y: event.clientY, time: now };

    // Pointer velocity drives the offset and tilt; the elastic ease adds a springy wobble.
    gsap.to(image, {
      x: gsap.utils.clamp(-24, 24, velocityX * 1.1),
      y: gsap.utils.clamp(-18, 18, velocityY * 1.1),
      rotation: gsap.utils.clamp(-20, 20, velocityX * 1.2),
      rotationX: gsap.utils.clamp(-16, 16, -velocityY),
      rotationY: gsap.utils.clamp(-16, 16, velocityX ),
      duration: 0.85,
      ease: "elastic.out(1, 0.5)",
      transformPerspective: 700,
    });
  };

  const stopWobble = () => {
    if (!desktopPointer.current) return;
    const image = imageRef.current;
    if (!image) return;

    gsap.killTweensOf(image);
    gsap.to(image, {
      rotation: 0,
      rotationX: 0,
      rotationY: 0,
      x: 0,
      y: 0,
      duration: 1.1,
      ease: "elastic.out(1, 0.45)",
      overwrite: "auto",
    });
  };

  
   

  useEffect(() => {
  



    const image = imageRef.current;
    if (!image) return;

    const desktopQuery = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    desktopPointer.current = desktopQuery.matches;
    const resetImage = () => {
      gsap.killTweensOf(image);
      gsap.to(image, { x: 0, y: 0, rotation: 0, rotationX: 0, rotationY: 0, duration: 0.5, ease: "power2.out" });
    };
    const onBreakpointChange = (event: MediaQueryListEvent) => {
      desktopPointer.current = event.matches;
      resetImage();
    };
    desktopQuery.addEventListener("change", onBreakpointChange);

    let targetX = 0;
    let targetY = 0;
    let frame = 0;
    let currentX = 0;
    let currentY = 0;
    const onOrientation = (event: DeviceOrientationEvent) => {
      if (desktopPointer.current || event.gamma === null || event.beta === null) return;
      // Map the usual phone tilt range to a restrained, natural image movement.
      targetX = gsap.utils.clamp(-18, 18, event.gamma * 0.65);
      targetY = gsap.utils.clamp(-14, 14, (event.beta - 45) * 0.35);
      if (!frame) frame = requestAnimationFrame(animateTilt);
    };
    const startMotion = async () => {
      const orientation = typeof DeviceOrientationEvent === "undefined"
        ? undefined
        : DeviceOrientationEvent as typeof DeviceOrientationEvent & {
            requestPermission?: () => Promise<PermissionState>;
          };
      if (!orientation) {
        setMotionUnavailable(true);
        return false;
      }
      try {
        // iOS Safari requires this call to happen directly inside a user gesture.
        if (typeof orientation.requestPermission === "function") {
          const permission = await orientation.requestPermission();
          
          if (permission !== "granted") {
            setMotionUnavailable(true);
            return false;
          }else{
            setDance("Tilt your phone, let's dance!")
          }
        }
        window.addEventListener("deviceorientation", onOrientation);
        setNeedsMotionPermission(false);
        setMotionUnavailable(false);
        return true;
      } catch {
        // Safari can reject when motion access is disabled in its site settings.
        setMotionUnavailable(true);
        return false;
      }
    };
    requestMotionRef.current = startMotion;
    const animateTilt = () => {
      frame = 0;
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      gsap.set(image, {
        x: currentX,
        y: currentY,
        rotation: currentX * 0.35,
        rotationX: -currentY * 0.55,
        rotationY: currentX * 0.65,
        transformPerspective: 700,
      });
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        frame = requestAnimationFrame(animateTilt);
      }
    };

    if (!desktopPointer.current) {
      const orientation = typeof DeviceOrientationEvent === "undefined"
        ? undefined
        : DeviceOrientationEvent as typeof DeviceOrientationEvent & {
            requestPermission?: () => Promise<PermissionState>;
          };
      if (typeof orientation?.requestPermission === "function") {
        // Show a control so iOS Safari can request permission from a user gesture.
        setNeedsMotionPermission(true);
      } else if (orientation) {
        window.addEventListener("deviceorientation", onOrientation);
      } else {
        setNeedsMotionPermission(true);
      }
    }
    return () => {
      desktopQuery.removeEventListener("change", onBreakpointChange);
      window.removeEventListener("deviceorientation", onOrientation);
      requestMotionRef.current = null;
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    gsap.registerPlugin(SplitText);
    const loader = root.current?.querySelector<HTMLElement>(".loading-bar");
    const loaderText = loader?.querySelector<HTMLElement>(".split");
    const counter = loader?.querySelector<HTMLElement>(".counter");
    const buttonAnims = root.current?.querySelectorAll<HTMLElement>(".button-anim");
    if (!loader || !loaderText || !counter || !buttonAnims?.length) return;

    const splitLoaderText = new SplitText(loaderText, { type: "chars" });
    const splitButtonTexts = Array.from(buttonAnims, (button) =>
      new SplitText(button, { type: "chars" }),
    );

    const progress = { value: 0 };
    counter.textContent = "0";

    const loadingTimeline = gsap.timeline();
    loadingTimeline
      .to({}, { duration: 0.2 })
      .to(".pok",{
        delay:1.4,
        opacity:0,
        ease:"power3.inOut",
      })
      .from(splitLoaderText.chars, {
        yPercent: 100,
        overflow:"hidden",
        opacity: 0,
        duration: 0.65,
        stagger: { amount: 0.2 },
        ease: "power3.inOut",
      })
      .to(".counter",{
        opacity:1
      })
      .to(progress, {
        value: 100,
        duration: 1.8,
        ease: "power2.inOut",
        snap: { value: 1 },
        onUpdate: () => {
          counter.textContent = `${progress.value}`;
        },
      })
      .to(loader, {
        yPercent: -100,
        duration: 0.8,
        ease: "power3.inOut",
      });

    const projects = root.current?.querySelector(".projects");
    if (!projects) {
      return () => {
        loadingTimeline.kill();
        splitLoaderText.revert();
      };
    }

    const splitText = new SplitText(projects, { type: "lines" });
    const splitText2 = new SplitText(".header h1", { type: "words" });
    const splitText3 = new SplitText(".works ", { type: "lines" });
    const tl = gsap.timeline({ defaults: { ease: "power1.out" } });

    tl.from(splitText2.words, {
      delay: 0.2,
      opacity: 0,
      stagger: 0.25,
      y: 20,
      duration: 1,
    });

    tl.from(splitText.lines, {
      delay: 0.5,
      opacity: 0,
      y: -10,
      duration: 1,
      stagger: 0.25,
      ease: "power1.out",
    })

    tl.from(splitText3.lines, {
      delay: 0.1,
      opacity: 0,
      y: 20,
      duration: 1,
      stagger: 0.25,
      ease: "power1.out",
    });

    // const buttonLoops = splitButtonTexts.map((splitButtonText, index) =>
     
    
    // buttonLoopRef.current = gsap.timeline().add(buttonLoops, 0);

   }, []);

  return (
        <div ref={root} className="h-dvh w-full overflow-hidden flex flex-col justify-around items-center bg-[#D5D5D8] text-[#7A1F3D]">
          <div className="loading-bar flex absolute bg-[#D5D5D8]  z-50 w-full h-full shrink-0 flex-row items-center justify-between px-3">
          
          <div className="flex flex-row items-center justify-between gap-4">
            <h1 className={`split ${bioRhyme.className} bold text-l md:text-2xl split-text text-[#7A1F3D] `}>
              who's that pokemon?
            </h1>
             <img  src='/pokemon.png' alt=""  className='pok  h-auto w-[18vw] animate-bounce ml-5 -mt-10 md:w-[8vw] rounded-full '/>
            </div>
            <h1 className={` ${bioRhyme.className} opacity-0 counter text-[#7A1F3D] text-2xl font-bold`}>
         0
            </h1>
          </div>
          <div className="flex w-full shrink-0 flex-row items-center mt-2 justify-between px-2 sm:px-4">
          <p className={`p-2 text-xs sm:text-sm font-bold ${ibmPlexMono.className}`}>folio // tanzid</p>
          <div className="flex flex-row items-center justify-center gap-2">

          <div className="m-1 flex shrink-0 flex-row items-center justify-center border-l-2 border-[#7A1F3D] bg-[#BBDF32] p-1 font-bold cursor-pointer hover:scale-105">
          <a href='mailto:hellotanzid@gmail.com' className={`${ibmPlexMono.className} pl-3 text-sm text-[#7A1F3D]`}>say hi</a>
          <div className="h-2 w-2 animate-pulse  bg-[#7A1F3D] m-3"></div>
          </div>
          <div>
            <Link href='https://www.instagram.com/tanzid_akashe/' target="_blank" className="flex items-center justify-center">
              <img  src="/instagram.svg"  className="bg-[#BBDF32]  stroke-[#7A1F3D] border-l-2 border-[#7A1F3D] p-2 " alt="" />
            </Link>
          </div>
          </div>
          </div>

          <div className="heroText flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-2 px-4">
           <div className="header flex min-h-0 flex-col items-center justify-center">
            <img ref={imageRef} src='/chopa3.png' alt="" onPointerEnter={startWobble} onPointerDown={startWobble} onPointerMove={moveWobble} onPointerUp={stopWobble} onPointerCancel={stopWobble} onPointerLeave={stopWobble} style={{ touchAction: "pan-y" }} className='chopa h-auto w-[35vw] md:w-[14vw] rounded-full -mt-20'/>
            
               {showMotionButton && <button
               type="button"
                onClick={async () => {
                  buttonLoopRef.current?.kill();
                  const started = await requestMotionRef.current?.();
                  if (started) setShowMotionButton(false);
                }}
                className={`button-anim ${bioRhyme.className} m-3 flex  border border-[#7A1F3D] px-3 py-2 text-xs font-bold text-[#7A1F3D]`}
              >
                {motionUnavailable ? "motion access unavailable, unclucky of you!" : "see my head jiggle with your phone!"}
                <div className="px-1 py-1 m-1 bg-[#7A1F3D] animate-pulse rounded-full">

                </div>
              
              </button>}

              <p className={`${bioRhyme.className} text-[#3d1a26] text-xs font-bold text-center sm:text-sm`}>
                {dance}
              </p>
              
            <h1 className={`header -mt-2 text-center text-[15vw] md:text-[11rem] font-bold italic  ${bioRhyme.className}`}>hello there </h1>
           </div>
           
           <div className="flex w-full max-w-5xl flex-col items-center justify-center gap-3 sm:flex-row sm:items-start sm:gap-8">
            
            <div className="projects w-[90%] max-w-md text-left sm:w-1/2">
              <p className={`${bioRhyme.className} text-xs overflow-hidden h-full text-justify sm:text-sm`}>This is Tanzid, a really friendly neighborhood BBA guy and a full stack Web Dev. with a knack for code, design, and everything in between. Also Good in art and dissecting creative fields and spectrum. I can help you with your niche to standout in this saturation.</p>
            </div>
            
            <div className="works mt-1 flex w-full flex-col justify-end border-0 p-2 sm:mt-0 sm:w-1/2 sm:p-3">
              <p className={`${ibmPlexMono.className} mt-0 cursor-pointer bg-[#BBDF32] p-2 text-xs font-bold sm:text-sm`}>
                Work List worth showing:
              </p>
              <a href='https://byshunno.vercel.app' className={`${bioRhyme.className} my-1 p-1 text-xs transition-colors duration-300 hover:bg-[#BBDF32] sm:text-sm`}>1. House of shunno/o/oshim</a>
              <Link href='/cliapp' className={`${bioRhyme.className} my-1 p-1 text-xs transition-colors duration-300 hover:bg-[#BBDF32] sm:text-sm`}>2. [ The Project we will be working on ! ]</Link>
            </div>
           </div>

          </div>

          <div className="flex w-full  flex-row flex-wrap items-center justify-between text-xs sm:px-4 sm:text-sm">
            <p className={`${bioRhyme.className} font-bold`}>bleh</p>
            <p className={`${bioRhyme.className} font-bold`}>bleh</p>
            <p className={`${bioRhyme.className} font-bold`}>bleh</p>
            <p className={`${bioRhyme.className} font-bold`}>bleh</p>
            <p className={`${bioRhyme.className} font-bold`}>bleh</p>
            <p className={`${bioRhyme.className} font-bold`}>bleh</p>
            <p className={`${bioRhyme.className} font-bold`}>bleh</p>
            <p className={`${bioRhyme.className} font-bold`}>bleh</p>
            <p className={`${bioRhyme.className} font-bold`}>bleh</p>
          </div>
        </div>
  );
}
