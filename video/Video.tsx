import React from 'react';
import {loadFont as loadBebas} from '@remotion/google-fonts/BebasNeue';
import {loadFont as loadManrope} from '@remotion/google-fonts/Manrope';
import {Audio, Video} from '@remotion/media';
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import manifest from './manifest.generated.json';

const {fontFamily: displayFont} = loadBebas('normal', {weights: ['400'], subsets: ['latin']});
const {fontFamily: bodyFont} = loadManrope('normal', {weights: ['600', '800'], subsets: ['latin']});

type Scene = (typeof manifest.scenes)[number];

const secondsToFrames = (seconds: number) => Math.round(seconds * manifest.fps);

const activeSceneAt = (seconds: number) =>
  manifest.scenes.find((scene) => seconds >= scene.start && seconds < scene.start + scene.duration);

const FeatureCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = activeSceneAt(frame / fps);
  if (!scene) return null;
  const sceneIndex = manifest.scenes.findIndex((item) => item.id === scene.id);
  const sceneFrame = frame - secondsToFrames(scene.start);
  const entrance = spring({frame: sceneFrame, fps, config: {damping: 13, stiffness: 170}});
  const exit = interpolate(
    sceneFrame,
    [secondsToFrames(scene.duration) - 14, secondsToFrames(scene.duration)],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const direction = sceneIndex % 2 === 0 ? -1 : 1;
  const rotation = interpolate(entrance, [0, 1], [direction * 6, direction * -1.2]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 92,
        left: 40,
        width: 470,
        opacity: exit,
        transform: `translateX(${direction * (1 - entrance) * 130}px) rotate(${rotation}deg)`,
        transformOrigin: 'top left',
      }}
    >
      <div style={{position: 'absolute', inset: '10px -10px -10px 10px', borderRadius: 20, background: '#121713', border: '3px solid #121713'}} />
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: '17px 22px',
          borderRadius: 20,
          color: '#17211a',
          background: '#ffdb60',
          border: '3px solid #17211a',
        }}
      >
        <div style={{fontSize: 52, lineHeight: 1}}>{scene.emoji}</div>
        <div>
          <div style={{fontFamily: displayFont, fontSize: 44, lineHeight: 0.9, letterSpacing: 1.3}}>{scene.title}</div>
          <div style={{fontFamily: bodyFont, fontWeight: 800, fontSize: 15, marginTop: 9, letterSpacing: 0.2}}>{scene.kicker}</div>
        </div>
      </div>
    </div>
  );
};

const FeatureRail: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const now = frame / fps;
  const activeIndex = manifest.scenes.findIndex((scene) => now >= scene.start && now < scene.start + scene.duration);
  return (
    <div style={{position: 'absolute', right: 36, top: 34, display: 'flex', gap: 8}}>
      {manifest.scenes.map((scene, index) => {
        const active = index === activeIndex;
        const passed = index < activeIndex;
        return (
          <div
            key={scene.id}
            style={{
              width: active ? 70 : 24,
              height: 9,
              borderRadius: 999,
              background: active ? '#ffdb60' : passed ? '#f4f0d5' : 'rgba(255,255,255,.32)',
              border: '1px solid rgba(18,23,19,.4)',
              boxShadow: active ? '0 3px 12px rgba(0,0,0,.3)' : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

const AudioTimeline: React.FC = () => (
  <>
    <Audio src={staticFile(manifest.music)} volume={0.17} />
    {manifest.scenes.map((scene: Scene) => (
      <React.Fragment key={scene.id}>
        <Sequence from={secondsToFrames(scene.start + scene.voiceOffset)}>
          <Audio src={staticFile(scene.audio)} volume={1} />
        </Sequence>
        {'sfx' in scene && scene.sfx?.map((effect, index) => (
          <Sequence key={`${scene.id}-${index}`} from={secondsToFrames(scene.start + effect.at)}>
            <Audio src={staticFile(effect.src)} volume={effect.volume} />
          </Sequence>
        ))}
      </React.Fragment>
    ))}
  </>
);

export const DemoVideo: React.FC = () => {
  const trimBefore = secondsToFrames(manifest.videoTrimStart);
  return (
    <AbsoluteFill style={{backgroundColor: '#0c1710'}}>
      <Video src={staticFile(manifest.video)} trimBefore={trimBefore} volume={0} objectFit="cover" style={{width: '100%', height: '100%'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.12), transparent 22%, transparent 78%, rgba(0,0,0,.18))'}} />
      <AudioTimeline />
      <FeatureCard />
      <FeatureRail />
    </AbsoluteFill>
  );
};

export const ReviewSheet: React.FC = () => {
  const cols = 3;
  const gap = 14;
  const cellWidth = (1920 - gap * (cols + 1)) / cols;
  const rows = Math.ceil(manifest.scenes.length / cols);
  const cellHeight = (1080 - gap * (rows + 1)) / rows;
  const trimBase = secondsToFrames(manifest.videoTrimStart);
  return (
    <AbsoluteFill style={{backgroundColor: '#111b14', fontFamily: bodyFont}}>
      {manifest.scenes.map((scene, index) => {
        const x = gap + (index % cols) * (cellWidth + gap);
        const y = gap + Math.floor(index / cols) * (cellHeight + gap);
        const sample = scene.start + Math.min(scene.duration * 0.55, scene.duration - 0.5);
        return (
          <div key={scene.id} style={{position: 'absolute', left: x, top: y, width: cellWidth, height: cellHeight, overflow: 'hidden', borderRadius: 14, border: '2px solid #d6a72f', background: '#000'}}>
            <Video src={staticFile(manifest.video)} trimBefore={trimBase + secondsToFrames(sample)} volume={0} objectFit="cover" style={{width: '100%', height: '100%'}} />
            <div style={{position: 'absolute', left: 10, bottom: 10, color: 'white', background: 'rgba(0,0,0,.78)', borderRadius: 8, padding: '6px 10px', fontSize: 18, fontWeight: 800}}>{index + 1}. {scene.id}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
