import React, { useEffect, useState } from 'react';
import { hasFlag } from 'country-flag-icons';

type FlagsModule = typeof import('country-flag-icons/react/3x2');

let flagsModule: FlagsModule | undefined;
let flagsPromise: Promise<FlagsModule> | undefined;

const loadFlags = () => {
  flagsPromise ??= import('country-flag-icons/react/3x2').then((m) => {
    flagsModule = m;
    return m;
  });
  return flagsPromise;
};

/**
 * The flag SVG components are heavy, so they are loaded on demand instead of
 * being bundled with the boot-critical code.
 */
export function useCountryFlags(): FlagsModule | undefined {
  const [mod, setMod] = useState(flagsModule);
  useEffect(() => {
    if (mod) return undefined;
    let mounted = true;
    loadFlags().then((m) => {
      if (mounted) setMod(m);
    });
    return () => {
      mounted = false;
    };
  }, []);
  return mod;
}

interface CountryFlagProps {
  countryCode: string;
  style?: React.CSSProperties;
}

const CountryFlagIcon: React.FC<CountryFlagProps> = ({
  countryCode,
  style,
}) => {
  const flags = useCountryFlags();
  const FlagComponent = flags?.[countryCode as keyof FlagsModule] as
    | React.ComponentType<{ style?: React.CSSProperties }>
    | undefined;

  if (!hasFlag(countryCode)) {
    return (
      <div className="text-xs bg-gray-bg px-1 rounded-sm color-white">N/A</div>
    );
  }

  return FlagComponent ? <FlagComponent style={style} /> : <span style={style} />;
};

export default CountryFlagIcon;
