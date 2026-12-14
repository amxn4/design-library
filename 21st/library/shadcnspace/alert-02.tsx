import { CircleAlertIcon } from "lucide-react";

import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const AlertWithUserDetailDemo = () => {
  return (
    <Alert className="flex items-center justify-between cursor-pointer hover:scale-105 ease-in-out duration-300 max-w-md">
      <Avatar className="rounded-sm">
        <AvatarImage
          src="data:image/webp;base64,UklGRsoGAABXRUJQVlA4WAoAAAAwAAAALwAALwAASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBILgEAAA2AUG1b3earg99BmYLgoNRBqqBUAZsCQMESBRcFjYMlDqiCUQc46L2B/1RAREwAllNdCUkExBhOU0RhMkripRCyUqmdYgEyGoulUZOPuaxGXm17n0Uckd/tt3HZ/hslxdGPS+wXylIX/Ht2heLu4t+pJRi6/+GVsGDZNPHFH3hSt3tmwVXW7kFoNjBDAmDBl3QDCMUIZkhQ4Ey6gWGFzSyIlwoKzGvJTVbchOBWsSN8OiT6cDFIbuc1s1OQzMJYM5tSUKwCMG9YtUCjidMEpMEw6gGg0cTHP6TBsPF46mrJJPbPsOuIRdrhZWx/WRzwZn+2DDzeditbzF/egzt1VCT9YPHoj6JAOCBj3GqbK7Uj8rrB7XOktkf26GZl5IJp7lE0Tm1SshICSCmcw4jlVlA4IKYDAAAwEwCdASowADAAPhkKhEGhBOVtBABhLSACQNtLHs/49ZPB7z+UmmGfy7+h/lplqfyj/I6YX+V/4P8ruYG7J9gD+Uf0b+0fdh8eOcD5+/4vuBfxv+c/4j+1f3v/k/4H//+Hf0JP1LXyAhNhjjz29d+LwysT9Yk0qZ5HeNQToAcVLCVg4ID6NVyvBbHgFr0CdO5Zku2u5FP+Ql6q6fbYoKVq+8AA/v/+BU6K7VV8s5EMMyheuF/PeZKlgtvdNzU5tlZjgUzETsx0DKTmXszBLm1SNxD8c4TstOEPTZeQWzN0dS8fRG91dCVm/68NN+n/cYKN2Slz1f+3883Y1DBa6TMZn77rXrjH6Srd5HMOOquzjNmPBnnkdkMAt5GN+jgOV4NK7iklChnSSNiaQZQBxvEOfMn9JRr4p4L32KSbHVPa9gk+G77/dBL061x1k+elE2Yy+vidnP8hSDFPDxMzAz9lZZOpP6zwObp1+LJXWR5jduGw7KABeKEKJSw/eT6LKCyQ367irjdEVl+SZdTiz08Gub+JcM3t3biTLDhJSiqbb3DyK6y/yUSw5esWxFh0N09uCpaChAYzleGMFOmtFJbVq0YjSjJkZ2e70UYRRPmgTbyUFLellIdL5v/iaZA8Gq0dQUj8a3wdL/hH/7IsDFcfTn5qhPn/JO/2mAjLR1o67oqv6YUU0ttHXFimpNrxx7ZluFMoJC3i7eXYVzxCy2odJ3+Ggt70R1jvVaKtkF8RDqQ1LBattUu9IF4eGTSGksPbRdG8Yp4muVyGJyO3SGj3/8DEBG0RLlVg5S7mWjJ9QAfeH4aXm38mufJ8x0CwJwjiGm7ufr849j+x2+UEZMi4fpw//+G9Ue7PUoxQ6NeglvYo9mT5HpB+c/GJ74jMY5VrApe5V5cIlMDGttqBB6CP1nd4IPD/UlZiw8IQgOn/kDRwIZuN5R2kUUxUABjeUgS15kEzMgbviwnlPCZEMCTJz/Rp+IGUuhcLhSsAF1z7oJiNt3FtHP4f/7MBfULlJCWsij/+g9vIoZVlzvbZPJnSD9usn1hX3meMvZUieLI8/PfaffpIKVag6nM2e7OpETPgFW7ZnsYyH/lPN3Er5W7NI+oGdLjnpRP38Q45O7r5IOTZmPSnuDowLyTIzFSKhjA2ViVPvQfSWMVZ0gP+uspcP/0C84f/WPTSvA9v53/65THVREmuzrNgoBk9yGOFR6rnFmK/7OF++RlfnoLXdgLrTEoAAAAA"
          alt="Rough Richards"
          className="rounded-sm"
        />
        <AvatarFallback className="text-xs">RR</AvatarFallback>
      </Avatar>
      <div className="flex-1 flex-col justify-center gap-1">
        <AlertTitle className="flex-1">
          Rough just dropped a reply on your image.
        </AlertTitle>
        <AlertDescription>
          12 unread{" "}
          <a
            href="#"
            className="text-teal-400 hover:text-teal-400/80! no-underline!"
          >
            Tap to see.
          </a>
        </AlertDescription>
      </div>
      <CircleAlertIcon className="text-teal-400!" />
    </Alert>
  );
};

export default AlertWithUserDetailDemo;
