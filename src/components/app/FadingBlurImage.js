'use client';

import { useEffect, useRef, useState } from 'react';
import Image, { getImageProps } from 'next/image';
import { cn } from 'cn';

const blurStyle = ({ width, height }, placeholder) =>
  getImageProps({ src: placeholder.blurDataURL, alt: '', width, height, unoptimized: true, ...placeholder }).props
    .style;

/**
 * next/image with a tiny `preview`, blurred while the image loads, that fades away. Its parent must be `relative`.
 * next/image drops its own placeholder at once, so a copy goes above the image. Only while the page waits for the image:
 * without JavaScript, or when the image is there first, it is never hidden.
 */
export default function FadingBlurImage({ preview, alt, onLoad, onError, ...props }) {
  const image = useRef(null);
  const [blur, setBlur] = useState('none'); // 'none' | 'shown' | 'fading'
  const placeholder = preview && { placeholder: 'blur', blurDataURL: preview };
  const fade = () => setBlur((current) => (current === 'shown' ? 'fading' : current));

  useEffect(() => {
    if (preview && !image.current.complete) setBlur('shown');
  }, [preview]);

  return (
    <>
      <Image
        {...props}
        alt={alt}
        {...placeholder}
        ref={image}
        onLoad={(event) => {
          fade();
          onLoad?.(event);
        }}
        onError={(event) => {
          fade();
          onError?.(event);
        }}
      />
      {preview && blur !== 'none' && (
        <span
          aria-hidden='true'
          style={blurStyle(props, placeholder)}
          className={cn(
            // A long press has to reach the image, to offer "Save to Photos"
            'pointer-events-none absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none',
            blur === 'fading' && 'opacity-0'
          )}
        />
      )}
    </>
  );
}
