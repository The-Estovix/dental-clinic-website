import Image from "next/image";

// Runs before first paint. A visitor who already saw the splash in this tab session goes straight
// to the page. The CSS timeline in globals.css fades the overlay out by itself, so it can never
// get stuck if scripts fail to load.
const skipIfSeen = `try{var s=document.getElementById("splash");if(sessionStorage.getItem("splash-seen")){s.style.display="none"}else{sessionStorage.setItem("splash-seen","1")}}catch(e){}`;

type SplashScreenProps = { clinicName: string; logoUrl?: string | null };

/** Branded loading screen shown once per visit: logo, clinic name and a progress line. */
export function SplashScreen({ clinicName, logoUrl }: SplashScreenProps) {
  return (
    <>
      <div
        id="splash"
        aria-hidden="true"
        className="splash"
        suppressHydrationWarning
      >
        <div className="splash-mark">
          <span className="splash-ring" />
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt=""
              width={112}
              height={112}
              priority
              className="splash-logo h-28 w-28 object-contain"
            />
          ) : (
            <span className="splash-logo font-serif text-6xl text-navy">
              {clinicName.charAt(0)}
            </span>
          )}
        </div>
        <p className="splash-name font-serif text-3xl text-navy">
          {clinicName}
        </p>
        <span className="splash-bar" />
      </div>
      <script dangerouslySetInnerHTML={{ __html: skipIfSeen }} />
    </>
  );
}
