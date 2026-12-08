import React, { Children, cloneElement, forwardRef, isValidElement, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  customClass?: string;
  children?: React.ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(({ customClass, children, ...rest }, ref) => (
  <div
    ref={ref}
    {...rest}
    className={`absolute top-1/2 left-1/2 rounded-xl border border-zinc-200 bg-white transform-3d will-change-transform backface-hidden ${customClass ?? ''} ${rest.className ?? ''}`.trim()}
    style={{
      ...(rest.style ?? {})
    }}
  >
    {children}
  </div>
));
Card.displayName = 'Card';

const makeSlot = (i: number, distX: number, distY: number, total: number) => ({
  x: i * distX,
  y: -i * distY,
  z: -i * distX * 1.5,
  zIndex: total - i
});

const placeNow = (el: HTMLElement, slot: { x: number, y: number, z: number, zIndex: number }, skew: number) =>
  gsap.set(el, {
    x: slot.x,
    y: slot.y,
    z: slot.z,
    xPercent: -50,
    yPercent: -50,
    skewY: skew,
    transformOrigin: 'center center',
    zIndex: slot.zIndex,
    force3D: true
  });

interface CardSwapProps {
  width?: number;
  height?: number;
  cardDistance?: number;
  verticalDistance?: number;
  delay?: number;
  pauseOnHover?: boolean;
  onCardClick?: (index: number) => void;
  skewAmount?: number;
  easing?: string;
  isCentered?: boolean;
  children: React.ReactNode;
}

const CardSwap = ({
  width = 500,
  height = 400,
  cardDistance = 60,
  verticalDistance = 70,
  delay = 5000,
  pauseOnHover = false,
  onCardClick,
  skewAmount = 6,
  easing = 'elastic',
  isCentered = false,
  children
}: CardSwapProps) => {
  const config =
    easing === 'elastic'
      ? {
          ease: 'elastic.out(0.6,0.9)',
          durDrop: 2,
          durMove: 2,
          durReturn: 2,
          promoteOverlap: 0.9,
          returnDelay: 0.05
        }
      : {
          ease: 'power1.inOut',
          durDrop: 0.8,
          durMove: 0.8,
          durReturn: 0.8,
          promoteOverlap: 0.45,
          returnDelay: 0.2
        };

  const childArr = useMemo(() => Children.toArray(children), [children]);
  const refs = useMemo(
    () => childArr.map(() => React.createRef<HTMLDivElement>()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [childArr.length]
  );

  const order = useRef(Array.from({ length: childArr.length }, (_, i) => i));

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const intervalRef = useRef<number | undefined>(undefined);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const total = refs.length;
    refs.forEach((r, i) => {
      if (r.current) placeNow(r.current, makeSlot(i, cardDistance, verticalDistance, total), skewAmount);
    });

    let isOnScreen = true;
    let isTabVisible = !document.hidden;

    const startInterval = () => {
      if (intervalRef.current == null && isOnScreen && isTabVisible) {
        intervalRef.current = window.setInterval(swap, delay);
      }
    };
    const stopInterval = () => {
      if (intervalRef.current != null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = undefined;
      }
    };
    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (!isTabVisible) {
        stopInterval();
        tlRef.current?.pause();
      } else if (isOnScreen) {
        tlRef.current?.play();
        tlRef.current?.kill();
        tlRef.current = null;
        startInterval();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting;
      if (isOnScreen && isTabVisible) {
        startInterval();
        tlRef.current?.play();
      } else {
        stopInterval();
        tlRef.current?.pause();
      }
    }, { rootMargin: '120px' });

    if (container.current) {
      observer.observe(container.current);
    }

    const swap = () => {
      if (order.current.length < 2) return;

      const [front, ...rest] = order.current;
      const elFront = refs[front].current;
      if (!elFront) return;

      const tl = gsap.timeline();
      tlRef.current = tl;

      tl.to(elFront, {
        y: '+=500',
        duration: config.durDrop,
        ease: config.ease
      });

      tl.addLabel('promote', `-=${config.durDrop * config.promoteOverlap}`);
      rest.forEach((idx, i) => {
        const el = refs[idx].current;
        if (!el) return;
        const slot = makeSlot(i, cardDistance, verticalDistance, refs.length);
        tl.set(el, { zIndex: slot.zIndex }, 'promote');
        tl.to(
          el,
          {
            x: slot.x,
            y: slot.y,
            z: slot.z,
            duration: config.durMove,
            ease: config.ease
          },
          `promote+=${i * 0.15}`
        );
      });

      const backSlot = makeSlot(refs.length - 1, cardDistance, verticalDistance, refs.length);
      tl.addLabel('return', `promote+=${config.durMove * config.returnDelay}`);
      tl.call(
        () => {
          gsap.set(elFront, { zIndex: backSlot.zIndex });
        },
        undefined,
        'return'
      );
      tl.to(
        elFront,
        {
          x: backSlot.x,
          y: backSlot.y,
          z: backSlot.z,
          duration: config.durReturn,
          ease: config.ease
        },
        'return'
      );

      tl.call(() => {
        order.current = [...rest, front];
      });
    };

    swap();
    intervalRef.current = window.setInterval(swap, delay);

    document.addEventListener('visibilitychange', handleVisibility);

    const node = pauseOnHover && container.current ? container.current : null;
    const pause = () => {
      tlRef.current?.pause();
      stopInterval();
    };
    const resume = () => {
      // Drop any in-flight tween before resuming the rotation.
      tlRef.current?.kill();
      tlRef.current = null;
      startInterval();
    };
    node?.addEventListener('mouseenter', pause);
    node?.addEventListener('mouseleave', resume);

    return () => {
      observer.disconnect();
      stopInterval();
      document.removeEventListener('visibilitychange', handleVisibility);
      node?.removeEventListener('mouseenter', pause);
      node?.removeEventListener('mouseleave', resume);
      tlRef.current?.kill();
      tlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardDistance, verticalDistance, delay, pauseOnHover, skewAmount, easing]);

  const rendered = childArr.map((child, i) => {
    if (!isValidElement<{
      ref?: React.Ref<HTMLDivElement>;
      style?: React.CSSProperties;
      onClick?: (e: React.MouseEvent<HTMLElement>) => void;
    }>(child)) {
      return child;
    }
    return cloneElement(child, {
      key: i,
      ref: refs[i],
      style: { width, height, ...(child.props.style ?? {}) },
      onClick: (e: React.MouseEvent<HTMLElement>) => {
        child.props.onClick?.(e);
        onCardClick?.(i);
      }
    });
  });

  return (
    <div
      ref={container}
      className={`relative overflow-visible ${
        isCentered 
          ? "flex items-center justify-center -translate-x-1/2 -translate-y-[10%]" 
          : "absolute bottom-0 right-0 transform translate-x-[5%] translate-y-[20%] origin-bottom-right"
      } perspective-[900px]`.trim()}
      style={{ width, height }}
    >
      {rendered}
    </div>
  );
};

export default CardSwap;
