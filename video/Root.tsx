import React from 'react';
import {Composition} from 'remotion';
import manifest from './manifest.generated.json';
import {DemoVideo, ReviewSheet} from './Video';

export const VideoRoot: React.FC = () => {
  const durationInFrames = Math.ceil(manifest.totalDuration * manifest.fps);
  return (
    <>
      <Composition
        id="DemoVideo"
        component={DemoVideo}
        durationInFrames={durationInFrames}
        fps={manifest.fps}
        width={manifest.width}
        height={manifest.height}
      />
      <Composition
        id="ReviewSheet"
        component={ReviewSheet}
        durationInFrames={1}
        fps={manifest.fps}
        width={1920}
        height={1080}
      />
    </>
  );
};
