// Brand rules: Google https://developers.google.com/identity/branding-guidelines · Microsoft https://learn.microsoft.com/en-us/entra/identity-platform/howto-add-branding-in-apps · GitHub https://brand.github.com/foundations/logo · X https://about.x.com/en/who-we-are/brand-toolkit · Discord https://discord.com/branding · Slack https://docs.slack.dev/authentication/sign-in-with-slack/ · Apple https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple · Facebook https://developers.facebook.com/docs/facebook-login/userexperience · GitLab https://about.gitlab.com/press/press-kit/ · LinkedIn https://brand.linkedin.com/in-logo
import { History, LoaderCircle } from "lucide-react"

import { cn } from "@/lib/utils"

export type Provider = "google" | "microsoft" | "github" | "x" | "discord" | "slack" | "apple" | "facebook" | "gitlab" | "linkedin"

export type SignInButtonStackedProps = {
  /** Providers in display order. The one in `lastUsed` moves to the top. */
  providers: Provider[]
  /** Where each provider's sign-in starts (an OAuth start route). Missing ones fall back to `/auth/<provider>`. */
  hrefs: Partial<Record<Provider, string>>
  /** The provider this person signed in with last time (from a cookie), tagged "Last used". */
  lastUsed: Provider | null
  /** `loading`: a provider was clicked and the redirect is on its way; `disabled`: sign-in is unavailable. */
  status: "idle" | "loading" | "disabled"
  /** The provider that was clicked, shown with a spinner while `status` is `loading`. */
  pending: Provider | null
}

export const signInButtonStackedDefaults: SignInButtonStackedProps = {
  providers: ["google", "apple", "microsoft", "github"],
  hrefs: {},
  lastUsed: "github",
  status: "idle",
  pending: null,
}

type MarkProps = {
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
};

type ToneProps<T extends string> = MarkProps & { tone?: T };

const GoogleG = ({ className, "aria-hidden": ariaHidden = true }: MarkProps) => (
  <svg viewBox="10 10 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
    <mask id="mask0_1298_12516" style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="10" y="10" width="20" height="20">
    <path d="M29.3987 18.1814H19.9849V22.0445H25.3598C25.1286 23.294 24.4294 24.3596 23.3676 25.0712C22.4746 25.6716 21.3266 26.0211 19.9849 26.0211C17.3864 26.0211 15.1823 24.2666 14.3947 21.9004C14.1952 21.2989 14.0853 20.6599 14.0853 19.9983C14.0853 19.3367 14.1952 18.6966 14.3947 18.0962C15.1823 15.7311 17.3864 13.9755 19.9849 13.9755C21.4524 13.9755 22.767 14.4816 23.8039 15.4713L26.6653 12.6057C24.936 10.9908 22.6786 10 19.9849 10C16.0832 10 12.705 12.2414 11.0618 15.5076C10.383 16.8592 10 18.3834 10 19.9994C10 21.6155 10.383 23.1396 11.0618 24.4913C12.705 27.7597 16.0832 30 19.9849 30C22.6797 30 24.9485 29.1137 26.6018 27.5861C28.4887 25.8452 29.5732 23.2702 29.5732 20.2275C29.5732 19.5182 29.5131 18.835 29.3987 18.1825V18.1814Z" fill="#E94FFF"/>
    </mask>
    <g mask="url(#mask0_1298_12516)">
    <g filter="url(#filter0_f_1298_12516)">
    <g clipPath="url(#paint0_angular_1298_12516_clip_path)"><g transform="matrix(0.00804129 -0.00805186 0.00804128 0.00805186 19.6819 19.7927)"><foreignObject x="-2105.64" y="-2105.64" width="4211.29" height="4211.29"><div style={{ background: "conic-gradient(from 90deg,rgba(255, 70, 65, 1) 0deg,rgba(255, 70, 65, 1) 4.14555deg,rgba(49, 134, 255, 1) 39.154deg,rgba(49, 134, 255, 1) 72.0044deg,rgba(0, 165, 183, 1) 96.7463deg,rgba(14, 188, 95, 1) 120.897deg,rgba(14, 188, 95, 1) 154.722deg,rgba(108, 196, 0, 1) 179.136deg,rgba(255, 204, 0, 1) 203.588deg,rgba(255, 211, 20, 1) 226.915deg,rgba(255, 204, 0, 1) 251.688deg,rgba(255, 106, 43, 1) 273.129deg,rgba(253, 70, 65, 1) 289.305deg,rgba(255, 70, 65, 1) 359.593deg,rgba(255, 70, 65, 1) 360deg)", height: "100%", width: "100%", opacity: 1 }} /></foreignObject></g></g><path d="M7.25922 19.7927C7.25922 12.6759 13.0209 6.90668 20.1283 6.90668C27.2357 6.90668 32.9973 12.6759 32.9973 19.7927C32.9973 26.9094 27.2357 32.6786 20.1283 32.6786C13.0209 32.6786 7.25921 26.9094 7.25922 19.7927Z"/>
    </g>
    <g filter="url(#filter1_f_1298_12516)">
    <ellipse cx="20.0496" cy="20.2413" rx="5.39634" ry="2.83537" transform="rotate(24.4473 20.0496 20.2413)" fill="#3186FF"/>
    </g>
    <g filter="url(#filter2_f_1298_12516)">
    <ellipse cx="33.3538" cy="18.2155" rx="7.43918" ry="3.09357" fill="#3186FF"/>
    </g>
    <g filter="url(#filter3_f_1298_12516)">
    <ellipse cx="25.2744" cy="16.2195" rx="7.40854" ry="2.37805" fill="#FF4641"/>
    </g>
    <g filter="url(#filter4_f_1298_12516)">
    <ellipse cx="29.5427" cy="12.9268" rx="7.40854" ry="2.37805" fill="#FF5B8B"/>
    </g>
    <g filter="url(#filter5_f_1298_12516)">
    <ellipse cx="24.4817" cy="19.878" rx="8.5061" ry="3.10976" fill="#3186FF"/>
    </g>
    <g filter="url(#filter6_f_1298_12516)">
    <ellipse cx="25.1842" cy="14.0197" rx="4.53882" ry="2.37805" transform="rotate(-28.6599 25.1842 14.0197)" fill="#FF4641"/>
    </g>
    </g>
    <defs>
    <filter id="filter0_f_1298_12516" x="5.25922" y="4.90668" width="29.7381" height="29.772" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
    <feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur_1298_12516"/>
    </filter>
    <clipPath id="paint0_angular_1298_12516_clip_path"><path d="M7.25922 19.7927C7.25922 12.6759 13.0209 6.90668 20.1283 6.90668C27.2357 6.90668 32.9973 12.6759 32.9973 19.7927C32.9973 26.9094 27.2357 32.6786 20.1283 32.6786C13.0209 32.6786 7.25921 26.9094 7.25922 19.7927Z"/></clipPath><filter id="filter1_f_1298_12516" x="12.9977" y="14.828" width="14.1038" height="10.8265" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
    <feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur_1298_12516"/>
    </filter>
    <filter id="filter2_f_1298_12516" x="23.9146" y="13.1219" width="18.8784" height="10.1871" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
    <feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur_1298_12516"/>
    </filter>
    <filter id="filter3_f_1298_12516" x="15.8659" y="11.8415" width="18.8171" height="8.7561" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
    <feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur_1298_12516"/>
    </filter>
    <filter id="filter4_f_1298_12516" x="20.1341" y="8.54878" width="18.8171" height="8.7561" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
    <feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur_1298_12516"/>
    </filter>
    <filter id="filter5_f_1298_12516" x="13.9756" y="14.7683" width="21.0122" height="10.2195" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
    <feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur_1298_12516"/>
    </filter>
    <filter id="filter6_f_1298_12516" x="19.0404" y="9.00419" width="12.2878" height="10.0309" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/>
    <feGaussianBlur stdDeviation="1" result="effect1_foregroundBlur_1298_12516"/>
    </filter>
    </defs>
  </svg>
);

const MicrosoftLogo = ({ className, "aria-hidden": ariaHidden = true }: MarkProps) => (
  <svg viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
    <rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
  </svg>
);

const GithubMark = ({ tone = "black", className, "aria-hidden": ariaHidden = true }: ToneProps<"black" | "white">) => {
  if (tone === "black") return (
    <svg viewBox="0 0 98 96" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <g clipPath="url(#clip0_730_27126)">
      <path d="M41.4395 69.3848C28.8066 67.8535 19.9062 58.7617 19.9062 46.9902C19.9062 42.2051 21.6289 37.0371 24.5 33.5918C23.2559 30.4336 23.4473 23.7344 24.8828 20.959C28.7109 20.4805 33.8789 22.4902 36.9414 25.2656C40.5781 24.1172 44.4062 23.543 49.0957 23.543C53.7852 23.543 57.6133 24.1172 61.0586 25.1699C64.0254 22.4902 69.2891 20.4805 73.1172 20.959C74.457 23.543 74.6484 30.2422 73.4043 33.4961C76.4668 37.1328 78.0937 42.0137 78.0937 46.9902C78.0937 58.7617 69.1934 67.6621 56.3691 69.2891C59.623 71.3945 61.8242 75.9883 61.8242 81.252L61.8242 91.2051C61.8242 94.0762 64.2168 95.7031 67.0879 94.5547C84.4102 87.9512 98 70.6289 98 49.1914C98 22.1074 75.9883 6.69539e-07 48.9043 4.309e-07C21.8203 1.92261e-07 -1.9479e-07 22.1074 -4.3343e-07 49.1914C-6.20631e-07 70.4375 13.4941 88.0469 31.6777 94.6504C34.2617 95.6074 36.75 93.8848 36.75 91.3008L36.75 83.6445C35.4102 84.2188 33.6875 84.6016 32.1562 84.6016C25.8398 84.6016 22.1074 81.1563 19.4277 74.7441C18.375 72.1602 17.2266 70.6289 15.0254 70.3418C13.877 70.2461 13.4941 69.7676 13.4941 69.1934C13.4941 68.0449 15.4082 67.1836 17.3223 67.1836C20.0977 67.1836 22.4902 68.9063 24.9785 72.4473C26.8926 75.2227 28.9023 76.4668 31.2949 76.4668C33.6875 76.4668 35.2187 75.6055 37.4199 73.4043C39.0469 71.7773 40.291 70.3418 41.4395 69.3848Z" fill="black"/>
      </g>
      <defs>
      <clipPath id="clip0_730_27126">
      <rect width="98" height="96" fill="white"/>
      </clipPath>
      </defs>
    </svg>
  );
  if (tone === "white") return (
    <svg viewBox="0 0 98 96" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <g clipPath="url(#clip0_730_27136)">
      <path d="M41.4395 69.3848C28.8066 67.8535 19.9062 58.7617 19.9062 46.9902C19.9062 42.2051 21.6289 37.0371 24.5 33.5918C23.2559 30.4336 23.4473 23.7344 24.8828 20.959C28.7109 20.4805 33.8789 22.4902 36.9414 25.2656C40.5781 24.1172 44.4062 23.543 49.0957 23.543C53.7852 23.543 57.6133 24.1172 61.0586 25.1699C64.0254 22.4902 69.2891 20.4805 73.1172 20.959C74.457 23.543 74.6484 30.2422 73.4043 33.4961C76.4668 37.1328 78.0937 42.0137 78.0937 46.9902C78.0937 58.7617 69.1934 67.6621 56.3691 69.2891C59.623 71.3945 61.8242 75.9883 61.8242 81.252L61.8242 91.2051C61.8242 94.0762 64.2168 95.7031 67.0879 94.5547C84.4102 87.9512 98 70.6289 98 49.1914C98 22.1074 75.9883 6.69539e-07 48.9043 4.309e-07C21.8203 1.92261e-07 -1.9479e-07 22.1074 -4.3343e-07 49.1914C-6.20631e-07 70.4375 13.4941 88.0469 31.6777 94.6504C34.2617 95.6074 36.75 93.8848 36.75 91.3008L36.75 83.6445C35.4102 84.2188 33.6875 84.6016 32.1562 84.6016C25.8398 84.6016 22.1074 81.1563 19.4277 74.7441C18.375 72.1602 17.2266 70.6289 15.0254 70.3418C13.877 70.2461 13.4941 69.7676 13.4941 69.1934C13.4941 68.0449 15.4082 67.1836 17.3223 67.1836C20.0977 67.1836 22.4902 68.9063 24.9785 72.4473C26.8926 75.2227 28.9023 76.4668 31.2949 76.4668C33.6875 76.4668 35.2187 75.6055 37.4199 73.4043C39.0469 71.7773 40.291 70.3418 41.4395 69.3848Z" fill="white"/>
      </g>
      <defs>
      <clipPath id="clip0_730_27136">
      <rect width="98" height="96" fill="white"/>
      </clipPath>
      </defs>
    </svg>
  );
  return null;
};

const XLogo = ({ tone = "black", className, "aria-hidden": ariaHidden = true }: ToneProps<"white" | "black">) => {
  if (tone === "white") return (
    <svg viewBox="0 0 1200 1227" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <path d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z" fill="white"/>
    </svg>
  );
  if (tone === "black") return (
    <svg viewBox="0 0 1200 1227" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <path d="M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z" fill="black"/>
    </svg>
  );
  return null;
};

const DiscordMark = ({ tone = "blurple", className, "aria-hidden": ariaHidden = true }: ToneProps<"blurple" | "black" | "white">) => {
  if (tone === "blurple") return (
    <svg viewBox="0 0 126.644 96" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <path fill="#5865f2" d="M81.15,0c-1.2376,2.1973-2.3489,4.4704-3.3591,6.794-9.5975-1.4396-19.3718-1.4396-28.9945,0-.985-2.3236-2.1216-4.5967-3.3591-6.794-9.0166,1.5407-17.8059,4.2431-26.1405,8.0568C2.779,32.5304-1.6914,56.3725.5312,79.8863c9.6732,7.1476,20.5083,12.603,32.0505,16.0884,2.6014-3.4854,4.8998-7.1981,6.8698-11.0623-3.738-1.3891-7.3497-3.1318-10.8098-5.1523.9092-.6567,1.7932-1.3386,2.6519-1.9953,20.281,9.547,43.7696,9.547,64.0758,0,.8587.7072,1.7427,1.3891,2.6519,1.9953-3.4601,2.0457-7.0718,3.7632-10.835,5.1776,1.97,3.8642,4.2683,7.5769,6.8698,11.0623,11.5419-3.4854,22.3769-8.9156,32.0509-16.0631,2.626-27.2771-4.496-50.9172-18.817-71.8548C98.9811,4.2684,90.1918,1.5659,81.1752.0505l-.0252-.0505ZM42.2802,65.4144c-6.2383,0-11.4159-5.6575-11.4159-12.6535s4.9755-12.6788,11.3907-12.6788,11.5169,5.708,11.4159,12.6788c-.101,6.9708-5.026,12.6535-11.3907,12.6535ZM84.3576,65.4144c-6.2637,0-11.3907-5.6575-11.3907-12.6535s4.9755-12.6788,11.3907-12.6788,11.4917,5.708,11.3906,12.6788c-.101,6.9708-5.026,12.6535-11.3906,12.6535Z"/>
    </svg>
  );
  if (tone === "black") return (
    <svg viewBox="0 0 126.644 96" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <path d="M81.15,0c-1.2376,2.1973-2.3489,4.4704-3.3591,6.794-9.5975-1.4396-19.3718-1.4396-28.9945,0-.985-2.3236-2.1216-4.5967-3.3591-6.794-9.0166,1.5407-17.8059,4.2431-26.1405,8.0568C2.779,32.5304-1.6914,56.3725.5312,79.8863c9.6732,7.1476,20.5083,12.603,32.0505,16.0884,2.6014-3.4854,4.8998-7.1981,6.8698-11.0623-3.738-1.3891-7.3497-3.1318-10.8098-5.1523.9092-.6567,1.7932-1.3386,2.6519-1.9953,20.281,9.547,43.7696,9.547,64.0758,0,.8587.7072,1.7427,1.3891,2.6519,1.9953-3.4601,2.0457-7.0718,3.7632-10.835,5.1776,1.97,3.8642,4.2683,7.5769,6.8698,11.0623,11.5419-3.4854,22.3769-8.9156,32.0509-16.0631,2.626-27.2771-4.496-50.9172-18.817-71.8548C98.9811,4.2684,90.1918,1.5659,81.1752.0505l-.0252-.0505ZM42.2802,65.4144c-6.2383,0-11.4159-5.6575-11.4159-12.6535s4.9755-12.6788,11.3907-12.6788,11.5169,5.708,11.4159,12.6788c-.101,6.9708-5.026,12.6535-11.3907,12.6535ZM84.3576,65.4144c-6.2637,0-11.3907-5.6575-11.3907-12.6535s4.9755-12.6788,11.3907-12.6788,11.4917,5.708,11.3906,12.6788c-.101,6.9708-5.026,12.6535-11.3906,12.6535Z"/>
    </svg>
  );
  if (tone === "white") return (
    <svg viewBox="0 0 126.644 96" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
      <path fill="#fff" d="M81.15,0c-1.2376,2.1973-2.3489,4.4704-3.3591,6.794-9.5975-1.4396-19.3718-1.4396-28.9945,0-.985-2.3236-2.1216-4.5967-3.3591-6.794-9.0166,1.5407-17.8059,4.2431-26.1405,8.0568C2.779,32.5304-1.6914,56.3725.5312,79.8863c9.6732,7.1476,20.5083,12.603,32.0505,16.0884,2.6014-3.4854,4.8998-7.1981,6.8698-11.0623-3.738-1.3891-7.3497-3.1318-10.8098-5.1523.9092-.6567,1.7932-1.3386,2.6519-1.9953,20.281,9.547,43.7696,9.547,64.0758,0,.8587.7072,1.7427,1.3891,2.6519,1.9953-3.4601,2.0457-7.0718,3.7632-10.835,5.1776,1.97,3.8642,4.2683,7.5769,6.8698,11.0623,11.5419-3.4854,22.3769-8.9156,32.0509-16.0631,2.626-27.2771-4.496-50.9172-18.817-71.8548C98.9811,4.2684,90.1918,1.5659,81.1752.0505l-.0252-.0505ZM42.2802,65.4144c-6.2383,0-11.4159-5.6575-11.4159-12.6535s4.9755-12.6788,11.3907-12.6788,11.5169,5.708,11.4159,12.6788c-.101,6.9708-5.026,12.6535-11.3907,12.6535ZM84.3576,65.4144c-6.2637,0-11.3907-5.6575-11.3907-12.6535s4.9755-12.6788,11.3907-12.6788,11.4917,5.708,11.3906,12.6788c-.101,6.9708-5.026,12.6535-11.3906,12.6535Z"/>
    </svg>
  );
  return null;
};

const SlackMark = ({ className, "aria-hidden": ariaHidden = true }: MarkProps) => (
  <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
    <g>
    <path fill="#e3066a" d="M84.039,252.769c0,23.127-18.893,42.02-42.02,42.02S0,275.896,0,252.769s18.893-42.02,42.02-42.02h42.02v42.02Z"/>
    <path fill="#e3066a" d="M105.212,252.769c0-23.127,18.893-42.02,42.02-42.02s42.02,18.893,42.02,42.02v105.212c0,23.127-18.893,42.02-42.02,42.02s-42.02-18.893-42.02-42.02c0,0,0-105.212,0-105.212Z"/>
    </g>
    <g>
    <path fill="#00b3ff" d="M147.231,84.039c-23.127,0-42.02-18.893-42.02-42.02S124.104,0,147.231,0s42.02,18.893,42.02,42.02v42.02h-42.02Z"/>
    <path fill="#00b3ff" d="M147.231,105.212c23.127,0,42.02,18.893,42.02,42.02s-18.893,42.02-42.02,42.02H42.02c-23.127,0-42.02-18.893-42.02-42.02s18.893-42.02,42.02-42.02c0,0,105.212,0,105.212,0Z"/>
    </g>
    <g>
    <path fill="#41b658" d="M315.961,147.231c0-23.127,18.893-42.02,42.02-42.02s42.02,18.893,42.02,42.02-18.893,42.02-42.02,42.02h-42.02v-42.02Z"/>
    <path fill="#41b658" d="M294.788,147.231c0,23.127-18.893,42.02-42.02,42.02s-42.02-18.893-42.02-42.02V42.02c0-23.127,18.893-42.02,42.02-42.02s42.02,18.893,42.02,42.02v105.212Z"/>
    </g>
    <g>
    <path fill="#fcc003" d="M252.769,315.961c23.127,0,42.02,18.893,42.02,42.02s-18.893,42.02-42.02,42.02-42.02-18.893-42.02-42.02v-42.02h42.02Z"/>
    <path fill="#fcc003" d="M252.769,294.788c-23.127,0-42.02-18.893-42.02-42.02s18.893-42.02,42.02-42.02h105.212c23.127,0,42.02,18.893,42.02,42.02s-18.893,42.02-42.02,42.02h-105.212Z"/>
    </g>
  </svg>
);

// Labels: each brand's approved wording. Microsoft, Slack and Apple allow "Sign in with …", so every row says that,
// except Facebook, whose buttons read "Continue with Facebook".
const NAMES: Record<Provider, string> = {
  google: "Google",
  microsoft: "Microsoft",
  github: "GitHub",
  x: "X",
  discord: "Discord",
  slack: "Slack",
  apple: "Apple",
  facebook: "Facebook",
  gitlab: "GitLab",
  linkedin: "LinkedIn",
}

// Each row's face. Exact values are the brands' own button specs and win over the theme tokens:
// Google light #FFFFFF / stroke #747775 / text #1F1F1F, dark #131314 / #8E918F / #E3E3E3, Medium 14px.
// Microsoft light #FFFFFF / border #8C8C8C / text #5E5E5E, dark #2F2F2F / text #FFFFFF, 15px weight 600.
// Slack default #FFFFFF / border #DDDDDD / text #000000, dark #4A154B / text #FFFFFF (no border), bold.
// Apple: "White with outline" on light grounds (black logo and title), "White" on dark grounds.
// GitHub, X, Discord, Facebook, GitLab and LinkedIn publish no outline spec, so they follow the theme with a stroke
// close to Google's.
const FACE: Record<Provider, string> = {
  google:
    "border-[#747775] bg-[#FFFFFF] text-sm font-medium text-[#1F1F1F] dark:border-[#8E918F] dark:bg-[#131314] dark:text-[#E3E3E3]",
  microsoft:
    "border-[#8C8C8C] bg-[#FFFFFF] text-sm font-semibold text-[#5E5E5E] dark:border-[#2F2F2F] dark:bg-[#2F2F2F] dark:text-[#FFFFFF]",
  github: "border-foreground/50 bg-background text-sm font-medium text-foreground",
  x: "border-foreground/50 bg-background text-sm font-medium text-foreground",
  discord: "border-foreground/50 bg-background text-sm font-medium text-foreground",
  slack:
    "border-[#DDDDDD] bg-[#FFFFFF] text-sm font-bold text-[#000000] dark:border-[#4A154B] dark:bg-[#4A154B] dark:text-[#FFFFFF]",
  apple: "border-[#000000] bg-[#FFFFFF] text-sm font-medium text-[#000000] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000]",
  facebook: "border-foreground/50 bg-background text-sm font-medium text-foreground",
  gitlab: "border-foreground/50 bg-background text-sm font-medium text-foreground",
  linkedin: "border-foreground/50 bg-background text-sm font-medium text-foreground",
}

function Mark({ provider }: { provider: Provider }) {
  switch (provider) {
    // Google: the full-colour G, 1:2 of the button's height region, never monochrome.
    case "google":
      return <GoogleG className="size-5" />
    // Microsoft: the four-square logo file at its 21px size (1px built-in padding).
    case "microsoft":
      return <MicrosoftLogo className="size-[21px]" />
    // GitHub and X: black on a light ground, white on a dark ground, at full strength (never grey or tinted).
    case "github":
      return (
        <>
          <GithubMark tone="black" className="h-5 w-auto dark:hidden" />
          <GithubMark tone="white" className="hidden h-5 w-auto dark:block" />
        </>
      )
    case "x":
      return (
        <>
          <XLogo tone="black" className="h-4 w-auto dark:hidden" />
          <XLogo tone="white" className="hidden h-4 w-auto dark:block" />
        </>
      )
    // Discord: the blurple symbol next to a label that names Discord.
    case "discord":
      return <DiscordMark tone="blurple" className="h-4 w-auto" />
    // Slack: the full-colour mark, 16px in a 36px button (the UI Pro control height), always present.
    case "slack":
      return <SlackMark className="size-4" />
    // Apple: the logo in the title's colour (black on the white button in both themes), left of the title.
    case "apple":
      return <AppleLogo tone="black" className="h-5 w-auto" />
    // Facebook: the blue circle with the white f.
    case "facebook":
      return <FacebookLogo tone="blue" className="size-5" />
    case "gitlab":
      return <GitlabTanuki className="size-6" />
    // LinkedIn: the blue bug on a light ground, the white bug on a dark ground.
    case "linkedin":
      return (
        <>
          <LinkedinBug tone="blue" className="size-[18px] dark:hidden" />
          <LinkedinBug tone="white" className="hidden size-[18px] dark:block" />
        </>
      )
  }
}

export function SignInButtonStacked(props: Partial<SignInButtonStackedProps>) {
  const { providers, hrefs, lastUsed, status, pending } = { ...signInButtonStackedDefaults, ...props }
  const recent = lastUsed && providers.includes(lastUsed) ? lastUsed : null
  const ordered = recent ? [recent, ...providers.filter((p) => p !== recent)] : providers
  const busy = status === "loading" ? (pending && ordered.includes(pending) ? pending : ordered[0]) : null

  return (
    <div className={cn("flex w-full flex-col gap-3 font-sans", recent && "pt-2.5")} aria-busy={busy ? true : undefined}>
      <ul className="flex flex-col gap-3" aria-label="Sign-in options">
        {ordered.map((p) => {
          const isBusy = p === busy
          const off = status === "disabled" || (busy !== null && !isBusy)
          const label = p === "facebook" ? "Continue with Facebook" : `Sign in with ${NAMES[p]}`
          return (
            <li key={p}>
              <a
                href={off || isBusy ? undefined : (hrefs[p] ?? `/auth/${p}`)}
                aria-disabled={off || isBusy ? true : undefined}
                aria-busy={isBusy ? true : undefined}
                data-provider={p}
                className={cn(
                  "group/sign-in relative isolate flex h-9 w-full items-center justify-center gap-3 rounded-md border px-12 leading-5 whitespace-nowrap no-underline transition-[box-shadow,opacity] select-none",
                  // Hover and press: a state layer in the label's own colour over the fill; the mark is never recoloured.
                  "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-current before:opacity-0 before:transition-opacity hover:before:opacity-[0.06] active:before:opacity-[0.1]",
                  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  FACE[p],
                  off && "pointer-events-none opacity-50",
                  isBusy && "pointer-events-none cursor-progress",
                )}
              >
                <Mark provider={p} />
                <span>{label}</span>
                {p === recent && !busy && (
                  <span className="pointer-events-none absolute -top-2.5 right-3 inline-flex h-5 items-center gap-1 rounded-full border border-border bg-background px-2 text-xs leading-none font-medium text-muted-foreground">
                    <History className="size-3" aria-hidden="true" />
                    <span className="sr-only">, </span>Last used
                  </span>
                )}
                {isBusy && (
                  <LoaderCircle
                    className="absolute right-4 size-4 motion-safe:animate-spin"
                    aria-hidden="true"
                  />
                )}
              </a>
            </li>
          )
        })}
      </ul>
      <p className="sr-only" aria-live="polite">
        {busy ? `Redirecting to ${NAMES[busy]}…` : ""}
      </p>
    </div>
  )
}

const AppleLogo = ({ tone = "black", className, "aria-hidden": ariaHidden = true }: ToneProps<"black" | "white">) => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
    <path fill={tone === "white" ? "#FFFFFF" : "#000000"} d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>
  </svg>
);

// Facebook: "blue" is the blue circle with a white f (the f is drawn white so it never shows the ground behind it);
// "white" is the white circle with a cut-out f, for a Facebook-blue fill.
const FacebookLogo = ({ tone = "blue", className, "aria-hidden": ariaHidden = true }: ToneProps<"blue" | "white">) => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
    {tone === "blue" && <circle cx="12" cy="12.044" r="11.9" fill="#FFFFFF"/>}
    <path fill={tone === "white" ? "#FFFFFF" : "#1877F2"} d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/>
  </svg>
);

// GitLab: the full-colour tanuki from the press kit (tanuki-color.svg), cropped to the mark.
const GitlabTanuki = ({ className, "aria-hidden": ariaHidden = true }: MarkProps) => (
  <svg viewBox="106 106 168 168" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
    <path fill="#E24329" d="M265.26416,174.37243l-.2134-.55822-21.19899-55.30908c-.4236-1.08359-1.18542-1.99642-2.17699-2.62689-.98837-.63373-2.14749-.93253-3.32305-.87014-1.1689.06239-2.29195.48925-3.20809,1.21821-.90957.73554-1.56629,1.73047-1.87493,2.85346l-14.31327,43.80662h-57.90965l-14.31327-43.80662c-.30864-1.12299-.96536-2.11791-1.87493-2.85346-.91614-.72895-2.03911-1.15582-3.20809-1.21821-1.17548-.06239-2.33468.23641-3.32297.87014-.99166.63047-1.75348,1.5433-2.17707,2.62689l-21.19891,55.31237-.21348.55493c-6.28158,16.38521-.92929,34.90803,13.05891,45.48782.02621.01641.04922.03611.07552.05582l.18719.14119,32.29094,24.17392,15.97151,12.09024,9.71951,7.34871c2.34117,1.77316,5.57877,1.77316,7.92002,0l9.71943-7.34871,15.96822-12.09024,32.48142-24.31511c.02958-.02299.05588-.04269.08538-.06568,13.97834-10.57977,19.32735-29.09604,13.04905-45.47796Z"/>
    <path fill="#FC6D26" d="M265.26416,174.37243l-.2134-.55822c-10.5174,2.16062-20.20405,6.6099-28.49844,12.81593-.1346.0985-25.20497,19.05805-46.55171,35.19699,15.84998,11.98517,29.6477,22.40405,29.6477,22.40405l32.48142-24.31511c.02958-.02299.05588-.04269.08538-.06568,13.97834-10.57977,19.32735-29.09604,13.04905-45.47796Z"/>
    <path fill="#FCA326" d="M160.34962,244.23117l15.97151,12.09024,9.71951,7.34871c2.34117,1.77316,5.57877,1.77316,7.92002,0l9.71943-7.34871,15.96822-12.09024s-13.79772-10.41888-29.6477-22.40405c-15.85327,11.98517-29.65099,22.40405-29.65099,22.40405Z"/>
    <path fill="#FC6D26" d="M143.44561,186.63014c-8.29111-6.20274-17.97446-10.65531-28.49507-12.81264l-.21348.55493c-6.28158,16.38521-.92929,34.90803,13.05891,45.48782.02621.01641.04922.03611.07552.05582l.18719.14119,32.29094,24.17392s13.79772-10.41888,29.65099-22.40405c-21.34673-16.13894-46.42031-35.09848-46.55499-35.19699Z"/>
  </svg>
);

// LinkedIn: the [in] bug in LinkedIn blue, black or white (its only approved colours).
const LinkedinBug = ({ tone = "blue", className, "aria-hidden": ariaHidden = true }: ToneProps<"blue" | "black" | "white">) => (
  <svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden={ariaHidden} focusable="false">
    <path fill={tone === "white" ? "#FFFFFF" : tone === "black" ? "#000000" : "#0A66C2"} d="m44.4 0h-40.9c-1.9 0-3.5 1.5-3.5 3.5v41.1c0 1.9 1.6 3.4 3.5 3.4h40.9c1.9 0 3.5-1.5 3.6-3.5v-41c0-2-1.6-3.5-3.6-3.5zm-30.2 40.9h-7.1v-22.9h7.1v22.9zm-3.5-26c-2.3 0-4.1-1.8-4.1-4.1s1.8-4.1 4.1-4.1 4.1 1.8 4.1 4.1c0 2.2-1.8 4.1-4.1 4.1zm30.2 26h-7.1v-11.1c0-2.7 0-6.1-3.7-6.1s-4.3 2.9-4.3 5.9v11.3h-7.1v-22.9h6.8v3.1h0.1c1-1.8 3.3-3.7 6.7-3.7 7.2 0 8.5 4.7 8.5 10.9v12.6z"/>
  </svg>
);
