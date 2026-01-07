namespace spine {
    export class SkeletonRenderer extends egret.DisplayObjectContainer {
        public readonly skeleton: Skeleton;
        public readonly skeletonData: SkeletonData;
        public readonly state: AnimationState;
        public readonly stateData: AnimationStateData;
        public readonly slotRenderers: SlotRenderer[] = [];
        public readonly clipper: SkeletonClipping = new SkeletonClipping();

        public constructor(skeletonData: SkeletonData) {
            super();
            this['sortableChildren'] = true;
            this.scaleY = -1;
            this.touchEnabled = true;
            this.skeletonData = skeletonData;
            this.stateData = new AnimationStateData(skeletonData);
            this.state = new AnimationState(this.stateData);
            this.skeleton = new Skeleton(skeletonData);
            this.skeleton.updateWorldTransform();
            this.skeleton.setSlotsToSetupPose();

            for (const slot of this.skeleton.slots) {
                const renderer = new SlotRenderer(slot, this.clipper);
                renderer.renderSlot();
                this.addChild(renderer);
                this.slotRenderers.push(renderer);
            }
        }

        public findSlotRenderer(name: string): SlotRenderer | undefined {
            return this.slotRenderers.find(it => it.name === name);
        }

        public update(dt: number) {
            this.state.update(dt);
            this.state.apply(this.skeleton);
            this.skeleton.updateWorldTransform();
            const drawOrder = this.skeleton.drawOrder;

            for (let i = 0; i < drawOrder.length; i++) {
                const index = drawOrder[i].data.index;
                const renderer = this.slotRenderers[index];

                if (renderer['zIndex'] !== i) {
                    renderer['zIndex'] = i;
                }
                
                renderer.renderSlot();
            }
            this.clipper.clipEnd();
        }
    }
}