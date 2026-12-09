"use client";
import { IBM_Plex_Mono , Instrument_Serif} from "next/font/google";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import gsap from "gsap";
import Link from "next/link";
import { ScrollTrigger, SplitText } from "gsap/all";
import Lenis from "lenis";
import localFont from "next/font/local";

const metana = localFont({
  src: "./../public/fonts/bocum.otf"
});

const geom = localFont({
  src: "./../public/fonts/geom.otf"
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bioRhyme = Instrument_Serif({
 weight: '400',
 subsets: ["latin"],
});


export default function Home() {
  const [dance, setDance] = useState("");
  const [motionUnavailable, setMotionUnavailable] = useState(false);
  const [showMotionButton, setShowMotionButton] = useState(true);
  const [dw,setDw] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, time: 0 });
  const desktopPointer = useRef(false);
  const requestMotionRef = useRef<(() => Promise<boolean>) | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const loadingActive = useRef(true);
  const dvdRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const dvd = dvdRef.current;
    const bounds = dvd?.parentElement;
    if (!dvd || !bounds) return;

    let x = 0;
    let y = 0;
    let vx = .4;
    let vy = .1;
    let frame: number;
    const animate = () => {
      const maxX = Math.max(0, bounds.clientWidth - dvd.offsetWidth);
      const maxY = Math.max(0, bounds.clientHeight - dvd.offsetHeight);
      x += vx;
      y += vy;
      if (x <= 0 || x >= maxX) vx *= -1;
      if (y <= 0 || y >= maxY) vy *= -1;
      x = Math.min(maxX, Math.max(0, x));
      y = Math.min(maxY, Math.max(0, y));
      dvd.style.transform = `translate(${x}px, ${y}px)`;
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  const startWobble = (event: PointerEvent<HTMLImageElement>) => {
    if (!desktopPointer.current || !imageRef.current) return;
    gsap.killTweensOf(imageRef.current);
    pointerRef.current = { x: event.clientX, y: event.clientY, time: performance.now() };
  };

  const moveWobble = (event: PointerEvent<HTMLImageElement>) => {
    const image = imageRef.current;
    if (!desktopPointer.current || !image) return;

    const { x, y, time } = pointerRef.current;
    const now = performance.now();
    const elapsed = Math.max(now - time, 1);
    const velocityX = ((event.clientX - x) / elapsed) * 13;
    const velocityY = ((event.clientY - y) / elapsed) * 13;
    pointerRef.current = { x: event.clientX, y: event.clientY, time: now };

    gsap.to(image, {
      x: gsap.utils.clamp(-24, 24, velocityX * 1.1),
      y: gsap.utils.clamp(-18, 18, velocityY * 1.1),
      rotation: gsap.utils.clamp(-20, 20, velocityX * 1.2),
      rotationX: gsap.utils.clamp(-16, 16, -velocityY),
      rotationY: gsap.utils.clamp(-16, 16, velocityX),
      duration: 0.85,
      ease: "elastic.out(1, 0.5)",
      transformPerspective: 700,
      overwrite: "auto",
    });
  };

  const stopWobble = () => {
    const image = imageRef.current;
    if (!desktopPointer.current || !image) return;
    gsap.to(image, {
      x: 0,
      y: 0,
      rotation: 0,
      rotationX: 0,
      rotationY: 0,
      duration: 1.1,
      ease: "elastic.out(1, 0.45)",
      overwrite: "auto",
    });
  };

  useEffect(() => {
    setDw(window.innerWidth);
    const image = imageRef.current;
    if (!image) return;

    const desktopQuery = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    desktopPointer.current = desktopQuery.matches;
    const resetImage = () => gsap.to(image, {
      x: 0, y: 0, rotation: 0, rotationX: 0, rotationY: 0,
      duration: 0.5, ease: "power2.out", overwrite: "auto",
    });
    const onBreakpointChange = (event: MediaQueryListEvent) => {
      desktopPointer.current = event.matches;
      resetImage();
    };
    desktopQuery.addEventListener("change", onBreakpointChange);

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = 0;
    const animateTilt = () => {
      frame = 0;
      currentX += (targetX - currentX) * 0.25;
      currentY += (targetY - currentY) * 0.25;
      gsap.set(image, {
        x: currentX,
        y: currentY,
        rotation: currentX * 0.55,
        rotationX: -currentY * 0.55,
        rotationY: currentX * 0.75,
        transformPerspective: 700,
      });
      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        frame = requestAnimationFrame(animateTilt);
      }
    };
    const onOrientation = (event: DeviceOrientationEvent) => {
      if (desktopPointer.current || event.gamma === null || event.beta === null) return;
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
      }else{
        setDance("Shake your phone, let's dance!")
      }
      try {
        if (typeof orientation.requestPermission === "function") {
          const permission = await orientation.requestPermission();
          if (permission !== "granted") {
            setMotionUnavailable(true);
            return false;
          }else{
            setDance("Shake your phone, let's dance!")
          }
        }
        window.addEventListener("deviceorientation", onOrientation);
        setMotionUnavailable(false);
        return true;
      } catch {
        setMotionUnavailable(true);
        return false;
      }
    };
    requestMotionRef.current = startMotion;

    return () => {
      desktopQuery.removeEventListener("change", onBreakpointChange);
      window.removeEventListener("deviceorientation", onOrientation);
      requestMotionRef.current = null;
      if (frame) cancelAnimationFrame(frame);
      gsap.killTweensOf(image);
    };
  }, []);

  useEffect(() => {
    gsap.registerPlugin(SplitText, ScrollTrigger);
    const cardDescriptions = root.current?.querySelectorAll<HTMLElement>(".project-card-description");
    if (!cardDescriptions?.length) return;

    const splits = Array.from(cardDescriptions, (description) =>
      new SplitText(description, { type: "words", aria: "none" }),
    );

    const animations = splits.map((split, index) =>
      gsap.from(split.words, {
        opacity: 0,
        yPercent: 110,
        duration: 0.65,
        stagger: { amount: 0.2 },
        ease: "power3.inOut",
        scrollTrigger: {
          trigger: cardDescriptions[index],
          start: "top 85%",
          once: true,
        },
      }),
    );

    return () => {
      animations.forEach((animation) => {
        animation.scrollTrigger?.kill();
        animation.kill();
      });
      splits.forEach((split) => split.revert());
    };
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const eye = root.current?.querySelector<HTMLElement>(".eye");
    const pupil = eye?.querySelector<SVGRectElement>(".eye-pupil");
    if (!eye || !pupil) return;

    const gaze = gsap.to(pupil, {
      y: 15,
      ease: "none",
      scrollTrigger: {
        trigger: eye,
        start: "top bottom",
        end: "bottom center",
        scrub: 0.5,
      },
    });

    const about = root.current?.querySelector<HTMLElement>(".about");
    const cow = root.current?.querySelectorAll<HTMLElement>(".cow-section h1");
    const nextCow = root.current?.querySelector<HTMLElement>(".next-cow");
    const works = root.current?.querySelectorAll<HTMLElement>(".work-section h1");

    const aboutAnim = about && gsap.to(about, {
      opacity: 1,
      y: -15,
      ease: "none",
      scrollTrigger: {
        trigger: about,
        start: "top bottom",
        end: "top center",
        scrub: 0.5,
      },
    });

   
    const cowAnim = cow && gsap.to(cow, {
      opacity: 1,
      y: -10,
      stagger: 0.25,
      ease: "power3.inOut",
      scrollTrigger: {
        trigger: ".cow-section",
        start: "top bottom",
        end: "top center",
        // scrub: 0.5,
      },
    });

    const afterCowAnim = nextCow && gsap.to(nextCow, {
      opacity: 1,
      y: -15,
      ease: "power3.inOut", 
      scrollTrigger: {
        trigger: nextCow,
        start: "top bottom",
        end: "top center",
        // scrub: 0.5,
      },
    });

    const worksAnim = works && gsap.to(works, {
      opacity: 1,
      y: -15,
      stagger: 0.25,
      ease: "power3.inOut",
      scrollTrigger: {
        trigger: works,
        start: "top bottom",
        end: "top center",
        // scrub: 0.5,
      },
    });

    return () => {
      gaze.scrollTrigger?.kill();
      gaze.kill();
      aboutAnim?.scrollTrigger?.kill();
      aboutAnim?.kill();
      cowAnim?.scrollTrigger?.kill();
      cowAnim?.kill();
      afterCowAnim?.scrollTrigger?.kill();
      afterCowAnim?.kill();
      worksAnim?.scrollTrigger?.kill();
      worksAnim?.kill();

    };
  }, []);

  useEffect(() => {
    gsap.registerPlugin(SplitText);
    const loader = root.current?.querySelector<HTMLElement>(".loading-bar");
    const loaderText = loader?.querySelector<HTMLElement>(".split");
    const counter = loader?.querySelector<HTMLElement>(".counter");
    if (!loader || !loaderText || !counter) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    loadingActive.current = true;
    
    const splitText2 = new SplitText(".header h1", { type: "chars" });
    const splitText3 = new SplitText(".works ", { type: "lines" });


    const splitLoaderText = new SplitText(loaderText, { type: "chars" });
   

    const progress = { value: 0 };
    counter.textContent = "0";

    const loadingTimeline = gsap.timeline();
    loadingTimeline
      .to({}, { duration: 0.2 })
      .from(splitLoaderText.chars, {
        opacity:0,
        yPercent:110,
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
        onComplete: () => {
          loadingActive.current = false;
          document.body.style.overflow = previousOverflow;
          lenisRef.current?.start();
        },
      })
      .from(splitText2.chars, {
      opacity: 0,
      stagger: 0.05,
      y: 20,
      duration: 0.25,
    })
    .to(".bio",{
      opacity:1,
      y:-20,
      duration:0.65,
      ease:"power3.inOut",
    })
    .from(splitText3.lines, {
      delay: 0.1,
      opacity: 0,
      y: 20,
      duration: 1,
      stagger: 0.25,
      ease: "power1.out",
    });

    return () => {
      loadingTimeline.kill();
      loadingActive.current = false;
      document.body.style.overflow = previousOverflow;
      lenisRef.current?.start();
    };
   }, []);

  useEffect(() => {
    const lenis = new Lenis({ smoothWheel: true, syncTouch: false, lerp: 0.1 });
    lenisRef.current = lenis;
    if (loadingActive.current) lenis.stop();
    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
        <main ref={root} className="min-h-screen w-full overflow-x-hidden flex flex-col justify-around items-center bg-[#251721] text-[#C34121]">
          <div className="scroll-content flex w-full flex-col items-center">
          <div className="loading-bar fixed inset-0 bg-[#251721] z-50 w-screen h-screen shrink-0 px-3">

          <div className="flex w-full h-full flex-col items-center m-5 justify-center gap-4">
           <div className="flex">

             {/* <img  src='/pokemon.png' alt=""  className='pok  h-auto w-[18vw] animate-bounce  -mt-10 md:w-[8vw] rounded-full '/> */}
            <h1 className={` ${geom.className} opacity-50 bold text-l md:text-2xl split-text text-[#C34121] `}>
              channel <span className="text-[#F8DE8D] animate-pulse"> :: </span> 
            </h1>
            <h1 className={`split ${geom.className} bold text-l md:text-2xl split-text text-[#C34121] `}>
               : tanzid.tv 
            </h1>
           </div>

            </div>
            <div className="fixed bottom-0 right-0 flex flex-row items-center justify-center gap-2">
            <h1 className={` ${metana.className} opacity-0 counter text-[#C34121] text-[20vw] md:text-[10vw] m-3 font-bold`}> 0
            </h1>
            </div>
          </div>

          <div className="relative flex h-28 w-full  flex-row items-center mt-2 justify-between overflow-hidden px-2 sm:px-4">
            
             <p className={`p-2 text-lg sm:text-lg font-bold ${geom.className}`}> tanzid.tv //</p>
            <div className=" h-30 w-30 flex items-center justify-center relative">
             <img ref={dvdRef} className="dvd absolute left-0 top-0 w-25 z-1 h-auto rounded-full" src='/dvd.png' alt="" />
            </div>

          </div>

          <div className="heroText flex w-full flex-col items-center justify-center gap-2 px-4">
           <div className="header flex min-h-0 flex-col items-center justify-center">

           <div className="min-h-full flex flex-col items-center justify-end gap-2">
            <div className="relative mt-20 grid aspect-square w-[82vw] max-w-115 place-items-center text-current">
              <svg
                aria-hidden="true"
                viewBox="0 0 400 400"
                className="absolute inset-0 h-full w-full animate-marquee-spin"
              >
                <defs>
                  <path id="hello-there-circle" d="M 200,200 m -168,0 a 168,168 0 1,1 336,0 a 168,168 0 1,1 -336,0" />
                </defs>
                <text className={`${geom.className} fill-current text-[14px] font-bold  tracking-[3px]`}>
                  <textPath href="#hello-there-circle" textLength="1010" lengthAdjust="spacing">
                    hello there ! hello there ! hello there ! hello there  !
                  </textPath>
                </text>
              </svg>
              <img
                ref={imageRef}
                src="/chopa3.png"
                alt="Chopa mascot"
                onPointerEnter={startWobble}
                onPointerDown={startWobble}
                onPointerMove={moveWobble}
                onPointerUp={stopWobble}
                onPointerCancel={stopWobble}
                onPointerLeave={stopWobble}
                style={{ touchAction: "pan-y" }}
                className="relative z-10 h-auto w-[55vw] md:w-[14vw]"
              />
            </div>
            {showMotionButton && dw<1377  && (
              <>
              <button
                type="button"
                onClick={async () => {
                  const started = await requestMotionRef.current?.();
                  if (started) setShowMotionButton(false);
                }}
                className={`${bioRhyme.className} my-10 flex border border-[#C34121] px-3 py-2 text-xs font-bold text-[#C34121] hover:bg-[#C34121] hover:text-[#251721]`}
                >
                {motionUnavailable ? "motion access unavailable" : "Click this button to make me wobble!"}
                <span aria-hidden="true" className="m-1 rounded-full bg-[#7A1F3D] px-1 py-1 animate-pulse" />
              </button>
              <h1 className={`${geom.className} text-xs text-[#C34121]`}>{dance}</h1>
                </>
            )}

            <div className="w-full flex justify-center flex-col">
          <div className="flex flex-col sm:flex-row h-full justify-center p-10 w-full items-center ">
            <div className="flex flex-col items-center justify-center gap-2">
            <p className={` ${geom.className} text-center max-w-xs sm:max-w-2xl sm:text-xl my-10 `}>
              This is Tanzid, a really friendly neighborhood BBA guy and a full stack Web Dev. with a knack for code, design and everything in between. Also good at<span className="text-[#C34121] text-6xl mx-1">dissecting</span>  creative fields and spectrum. I can help you with your niche to standout in this saturation.
            </p>
            {/* <p className="w-full text-start underline p-2 text-3xl">basically</p> */}
             <p className={`bio text-[#F8DE8D] ${metana.className} text-3xl  my-10 m-4 text-justify sm:text-5xl`}><sup className={` ${geom.className} text-[#C34121]  text-lg text-end`}>( basically <br/></sup>
              Un-Shi*tifying the slop <br/> for <span className={` ${geom.className} text-[#C34121]  text-2xl mx-1`}>you )</span>
            </p>
            </div>
          </div>
          <div className="eye my-10 flex w-full flex-col items-center justify-center py-4">
            <div className="relative grid aspect-square w-64 max-w-[82vw] place-items-center">
            <img src='/eb.png' className="absolute  z-0 w-35" alt="" />
            <svg viewBox="0 0 120 72" className="relative z-10 h-14 w-24 overflow-visible" role="img" aria-hidden="true">
              <defs>
                <clipPath id="eye-shape-clip">
                  <path d="M8 36C20 17 39 8 60 8s40 9 52 28C100 55 81 64 60 64S20 55 8 36Z" />
                </clipPath>
              </defs>
              <path d="M8 36C20 17 39 8 60 8s40 9 52 28C100 55 81 64 60 64S20 55 8 36Z" fill="#D5D5D8" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
              <g clipPath="url(#eye-shape-clip)">
                {/* <circle className="eye-pupil" cx="60" cy="34" r="15" fill="currentColor" /> */}
                {/* <circle className="eye-pupil" cx="65" cy="29" r="4" fill="#F4EDEF" /> */}
                <rect className="eye-pupil" x="51" y="22" width="20" height="20" fill="currentColor" />
              </g>
            </svg>
            </div>
            <div className="w-64 max-w-[82vw] overflow-hidden text-center text-xs font-bold uppercase tracking-[0.2em]">
              <span className="sr-only">Complimentary full focus for you.</span>
              <div className="focus-marquee flex w-max" aria-hidden="true">
                <span className="shrink-0 pr-3">complimentary full focus for you&nbsp; ✦ &nbsp;complimentary full focus for you&nbsp; ✦ &nbsp;</span>
                <span className="shrink-0 pr-3">complimentary full focus for you&nbsp; ✦ &nbsp;complimentary full focus for younbsp; ✦ &nbsp;</span>
              </div>
            </div>
          </div>
          </div>
          </div>
        </div>
                    
           
          </div>

          </div>

          <section className="cow-section my-20 w-full shrink-0 flex flex-col justify-center items-center">
            <img src='/cow.png' className=" opacity-20 contain-content absolute " alt="" />
            <h1
            className={`${geom.className} opacity-0 text-center text-[15vw] md:text-[6rem] italic `}
            >
              <sup className={` text-2xl`}> I'm </sup>
            all about
            </h1>
            <h1
            className={`${geom.className} opacity-0 text-center text-[15vw] md:text-[6rem]  italic`}
            >
            all about <sup className={` text-xl`}> managing the cow <br/><span className={` ${metana.className} text-3xl text-[#F8DE8D]`}>better</span></sup>
            </h1>
            <h1 className={` ${geom.className}  opacity-0 text-center text-[15vw] md:text-[6rem] `}>with :</h1>
            </section>

            <section className=" next-cow opacity-0 px-20 w-full flex flex-col justify-center items-center">
            <div className={` ${geom.className} border px-35 py-55 rounded-full text-center text-[2rem] flex flex-col items-center justify-center gap-2 m-5`}>
            <h1 className=" italic underline text-xl text-[#F8DE8D]">proper</h1>
              <h1 className="  w-auto whitespace-nowrap">Creative Direction</h1>
              <h1 className="  w-auto whitespace-nowrap">Branding</h1>
              <h1 className=" w-auto whitespace-nowrap">Web Design</h1>
              <h1 className=" w-auto whitespace-nowrap">Front-End</h1>
              <h1 className="  w-auto whitespace-nowrap">Back-End</h1>
            </div>
            </section>

          {/* <section className="min-h-screen w-full shrink-0 flex flex-col justify-center items-center">
            <h1
            className={`${bioRhyme.className} text-center text-[20vw] md:text-[11rem] font-bold italic`}
            >
            Selected Works
            </h1>
            <img src='/spiral.png' className="w-24 rounded-full animate-spin duration-70000 h-auto absolute" alt="" />
            <h1
            className={`${bioRhyme.className} text-center text-[20vw] md:text-[11rem] font-bold italic`}
            >
            Selected Works
            </h1>
            </section> */}


          <section className="work-section my-30 w-full shrink-0 flex flex-col justify-center items-center">
            <img src='/showcase.png' className=" opacity-20  animate-bounce contain-content absolute " alt="" />
            <h1
            className={`${geom.className} opacity-0 text-center text-[15vw] md:text-[6rem] italic `}
            >
              <sup className={` text-2xl`}> some </sup>
            selected works
            </h1>
            <h1
            className={`${geom.className} opacity-0 text-center text-[15vw] md:text-[6rem]  italic`}
            >
            selected works <sup className={` text-xl`}> of <br/><span className={` ${metana.className} text-3xl text-[#F8DE8D]`}>mine :</span></sup>
            </h1>
            </section>

          <section className="min-h-screen w-full shrink-0 flex flex-col justify-center items-center">
          <div className="flex flex-col items-centers">
            {/* card */}
            <div className="max-w-2xl h-2xl w-auto p-2">
              <div className={` ${geom.className}   w-full flex-row flex items-center justify-end `}>
                <Link className="" href='https://byshunno.vercel.app'>
                  <h1 className=" text-[#F8DE8D] p-2 cursor-pointer hover:underline  text-lg my-5">
                    SHUNNO/O/OSHIM
                  </h1>
                </Link>
              </div>
                <Link href='https://byshunno.vercel.app'>
                  <img className="w-2xl h-auto border opacity-70 " src='/projects.png' alt="Riptide project artwork" />
              </Link>
              <div className="flex flex-col items-end justify-end py-5  gap-2">
                <div className="flex  flex-row items-center justify-between w-full">
                <p className={`${metana.className} text-5xl  px-15 py-13 border rounded-full`}>1</p>
                <p className={`project-card-description ${geom.className} text-bold text-justify  text-[#F8DE8D]  mx-3 max-w-2xs`}>
                  Shunno O oshim is a Avant garde perfume house, Main objective was the design language that aligned with the extravagance while not being cluttered with low-cost backend management.
                </p>
                </div>
              </div>
            </div>

             <div className="max-w-2xl h-2xl w-auto  mt-10 p-2">
              <div className={` ${geom.className} w-full  flex-row flex items-start`}>
                <div className="w-full  flex flex-row justify-end " onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}>
                  <h1 onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="text-[#F8DE8D] p-2    cursor-pointer hover:underline text-lg my-5">
                    YOUR PROJECT
                  </h1>
                </div>
              </div>
              <div onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="cursor-pointer hover:underline">
                  <div className="max-w-2xl h-[40vh] w-auto  border" >
                <h1 className={`p-2 ${geom.className}`}>LET'S BUILD THIS TOGETHER.</h1>
                  </div>
              </div>
              <div className="flex flex-col items-end justify-end py-4 gap-2">
                <div className="flex flex-row items-center justify-between w-full">
                <p className={`${metana.className} px-15 py-13 text-5xl border rounded-full`}>2</p>
                <p className={`project-card-description text-[#F8DE8D] ${geom.className} text-justify mx-3 max-w-2xs`}>
                  Your big idea deserves a big impact. Let's collaborate and bring your vision to life with a product that captivates and converts. With proper tools, vision and expertise
                </p>
                </div>
              </div>
            </div>
          </div>
          </section>

           <section className="work-section my-30 w-full shrink-0 flex flex-col justify-center items-center">
            <h1
            className={`${geom.className}  text-center text-[15vw] md:text-[6rem] italic `}
            >
              <sup className={` text-xl`}> wanna </sup>
            say hello ??
            </h1>
            <h1
            className={`${geom.className} text-center text-[15vw] md:text-[6rem]  italic`}
            >
            say hello  <sup className={` text-xl`}> to me ?? <br/><span className={` ${metana.className} text-3xl text-[#F8DE8D]`}>don't hesitate.</span></sup>
            </h1>
            <img src='/hi-cat.png' className=" absolute opacity-20 -mt-10 mb-10 contain-content w-screen sm:w-[85vw]" alt="" />
            </section>

            <Link href='mailto:hellotanzid@gmail.com'>
            <h1
            className={`${geom.className} text-center border px-10 py-20 hover:underline rounded-t-full text-[12vw] md:text-[5rem] font-bold `}
            >
            hey@tanzid
            </h1>
            </Link>

            <h1
            className={`${ibmPlexMono.className} text-center m-1 text-[2vw] md:text-[1rem] font-bold italic`}
            >
            C.TANZID.2026
            </h1>
            
        </main>
  );
}
