"use client";

import Image from "next/image";

import { logoIconsList } from "../constants";

interface LogoIconType {
  imgPath: string;
  name?: string;
}

const LogoIcon = ({ icon }: { icon: LogoIconType }) => {
  return (
    <div className="flex-none flex-center marquee-item">
      <Image src={icon.imgPath} alt={icon.name ?? ""} width={160} height={80} className="object-contain" />
    </div>
  );
};

const LogoShowcase = () => (
  <div className="md:my-20 my-10 relative">
    <div className="gradient-edge" />
    <div className="gradient-edge" />

    <div className="marquee h-52">
      <div className="marquee-box md:gap-12 gap-5">
        {logoIconsList.map((icon, index) => (
          <LogoIcon key={index} icon={icon} />
        ))}

        {logoIconsList.map((icon, index) => (
          <LogoIcon key={index} icon={icon} />
        ))}
      </div>
    </div>
  </div>
);

export default LogoShowcase;
