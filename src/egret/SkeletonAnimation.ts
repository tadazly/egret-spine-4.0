namespace spine {
    export class SkeletonAnimation extends egret.DisplayObjectContainer {
        public readonly renderer: SkeletonRenderer;
        public readonly state: AnimationState;
        public readonly stateData: AnimationStateData;
        public readonly skeleton: Skeleton;
        public readonly skeletonData: SkeletonData;
        private lastTime: number = 0;

        public constructor(skeletonData: SkeletonData) {
            super();
            this.renderer = new SkeletonRenderer(skeletonData);
            this.state = this.renderer.state;
            this.stateData = this.renderer.stateData;
            this.skeleton = this.renderer.skeleton;
            this.skeletonData = this.renderer.skeletonData;
            this.addChild(this.renderer);
            this.addEventListener(egret.Event.ADDED_TO_STAGE, this.onAddedToStage, this);
        }

        public get flipX(): boolean {
            return this.renderer.scaleX == -1;
        }

        public set flipX(flip: boolean) {
            this.renderer.scaleX = flip ? -1 : 1;
        }

        public get flipY(): boolean {
            return this.renderer.scaleY == 1;
        }

        public set flipY(flip: boolean) {
            this.renderer.scaleY = flip ? 1 : -1;
        }

        public setTimeScale(scale: number) {
            this.state.timeScale = scale;
        }

        /**
         * 混合时间
         * 当AnimationState更改当前动画时，会使用AnimationStateData中定义的混合时间自动混合动画(交叉淡入淡出)，从而实现流畅的动画过渡。
         * @param mixTime 
         * @param formAnim 
         * @param toAnim 
         */
        public setMix(mixTime: number, formAnim?: string, toAnim?: string) {
            if (formAnim && toAnim) {
                this.stateData.setMix(formAnim, toAnim, mixTime);
            } else {
                this.stateData.defaultMix = mixTime;
            }
        }

        public getAllSkinNames(): string[] {
            return this.skeletonData.skins.map(v => v.name);
        }

        public setSkinByName(skinName: string, clearTypeKey?: string) {
            this.skeleton.setSkinByName(skinName, clearTypeKey);
            this.skeleton.setToSetupPose();
        }

        public setRandomSkin() {
            let skins: string[] = this.getAllSkinNames();
            this.skeleton.setSkinByName(skins[Math.floor(Math.random() * skins.length)]);
            this.skeleton.setToSetupPose();
        }

        public playRandom(trackId: number = 0): Track {
            let animNames: string[] = this.skeletonData.animations.map(v => v.name);
            return this.play(animNames[Math.floor(Math.random() * animNames.length)], 0, trackId);
        }

        public playAll(loop = 0, trackID = 0): Track {
            let track = this.start(trackID);
            for (let anim of this.skeletonData.animations) {
                track.add(anim.name, loop)
            }
            return track;
        }

        public showAllName(loop = 0): void {
            for (let anim of this.skeletonData.animations) {
                console.log(anim.name, loop);
            }
        }

        public playList(animList: string[], loop = 0, trackID = 0): Track {
            let track = this.start(trackID);
            for (let anim of animList) {
                track.add(anim, loop);
            }
            return track;
        }

        public play(anim: string, loop = 0, trackID = 0, listener?: AnimationListener): Track {
            return this.start(trackID).add(anim, loop, listener);
        }


        /** 播放默认动画 */
        public playDefault(anim?: string, loop = 0, trackID = 0, listener?: AnimationListener): Track {
            if (!anim) {
                anim = this.skeletonData.animations[0].name;
            }
            return this.start(trackID).add(anim, loop, listener);
        }

        public start(trackID = 0): Track {
            this.skeleton.setToSetupPose()
            return new Track(this, trackID)
        }

        public stop(track: number) {
            this.state.clearTrack(track);
        }

        public stopAll(reset?: boolean) {
            this.state.clearTracks();
            if (reset) this.skeleton.setToSetupPose();
        }

        private onAddedToStage() {
            this.lastTime = getNowTime();
            this.addEventListener(egret.Event.ENTER_FRAME, this.onEnterFrame, this);
            this.addEventListener(egret.Event.REMOVED_FROM_STAGE, this.onRemovedFromStage, this);
        }

        private onRemovedFromStage() {
            this.removeEventListener(egret.Event.ENTER_FRAME, this.onEnterFrame, this);
            this.removeEventListener(egret.Event.REMOVED_FROM_STAGE, this.onRemovedFromStage, this);
        }

        private onEnterFrame() {
            const now = getNowTime();
            this.renderer.update(now - this.lastTime);
            this.lastTime = now;
        }
    }
}
