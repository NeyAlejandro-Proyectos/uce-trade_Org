import { useState } from 'react';

interface ScreenImage {
    src: string;
    srcSet: string;
    width: number;
    height: number;
}

export interface DemoScreen {
    title: string;
    description: string;
    alt: string;
    desktop: ScreenImage;
    mobile: ScreenImage;
}

interface Props {
    screens: DemoScreen[];
}


export default function DemoGallery({ screens }: Props) {
    // Position of the screen on display. Changing it makes React render again.
    const [selected, setSelected] = useState(0);
    const screen = screens[selected];

    if (!screen) return null;

    return (
        <div className="grid items-start gap-8 md:grid-cols-[14rem_1fr]">
            <div role="group" aria-label="Choose a screen" className="grid grid-cols-2 gap-3 md:grid-cols-1">
                {screens.map(({ title }, index) => (
                    <button
                        key={title}
                        type="button"
                        aria-pressed={index === selected}
                        onClick={() => setSelected(index)}
                        className={`min-h-11 cursor-pointer rounded-md border px-4 py-3 text-left font-semibold ${
                            index === selected
                                ? 'border-brand bg-brand text-white'
                                : 'border-line bg-surface text-brand hover:border-brand'
                        }`}
                    >
                        {title}
                    </button>
                ))}
            </div>

            <figure>
                {/* The browser downloads only one of the two: desktop or phone screenshot. */}
                <picture>
                    <source
                        media="(min-width: 48rem)"
                        srcSet={screen.desktop.srcSet}
                        sizes="(min-width: 72rem) 848px, 65vw"
                        width={screen.desktop.width}
                        height={screen.desktop.height}
                    />
                    <img
                        src={screen.mobile.src}
                        srcSet={screen.mobile.srcSet}
                        sizes="320px"
                        width={screen.mobile.width}
                        height={screen.mobile.height}
                        alt={screen.alt}
                        loading="lazy"
                        decoding="async"
                        className="mx-auto h-auto w-full max-w-80 rounded-lg border border-line md:max-w-none"
                    />
                </picture>
                <figcaption aria-live="polite" className="mt-4 max-w-prose text-muted">
                    {screen.description}
                </figcaption>
            </figure>
        </div>
    );
}