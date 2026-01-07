namespace spine {
    export let SHOW_DEBUG_MESH: boolean = false;
    const QuadIndices = [0, 1, 2, 2, 3, 0];
    export class SlotRenderer extends egret.Mesh {
        public premultipliedAlpha: boolean = false;
        private finalColor: Color = new Color();
        private darkColor: Color = new Color();
        private boneColor: number;
        private vertexSize: number = 2;
        // show debug mesh
        private debugRenderer: egret.Shape;

        public constructor(readonly slot: Slot, readonly clipper: SkeletonClipping) {
            super();
            this.name = slot.data.name;
            if (slot.data.blendMode === BlendMode.Additive || slot.data.blendMode === BlendMode.Screen) {
                this.blendMode = egret.BlendMode.ADD;
            }
            const meshNode = this.$renderNode as egret.sys.MeshNode;
            meshNode.vertices = <any>Utils.newFloatArray(this.vertexSize * 1024);
            if (SHOW_DEBUG_MESH) {
                this.addEventListener(egret.Event.ADDED_TO_STAGE, this.addDebugRenderer, this);
                this.addEventListener(egret.Event.REMOVED_FROM_STAGE, this.removeDebugRenderer, this);
            }
            
        }

        private addDebugRenderer() {
            if (!this.debugRenderer) {
                this.debugRenderer = new egret.Shape();
            }
            this.parent.addChildAt(this.debugRenderer, 9999);
        }

        private removeDebugRenderer() {
            if (this.debugRenderer && this.debugRenderer.parent) {
                this.debugRenderer.parent.removeChild(this.debugRenderer);
            }
        }

        public renderSlot() {
            const boneActive = this.slot.bone.active;
            const attachment = this.slot.getAttachment();

            if (this.debugRenderer) {
                this.debugRenderer.graphics.clear();
            }
            if (boneActive && attachment) {
                this.visible = true;
                if (attachment['region'] && attachment['region']['page'] && attachment['region']['page']['pma'] === true) {
                    this.premultipliedAlpha = true;
                }
                if (attachment instanceof RegionAttachment) {
                    this.updateColor(attachment.color);
                    this.updateRegionAttachment(attachment);
                }
                else if (attachment instanceof MeshAttachment) {
                    this.updateColor(attachment.color);
                    this.updateMeshAttachment(attachment);
                }
                else if (attachment instanceof ClippingAttachment) {
                    this.clipper.clipStart(this.slot, attachment);
                    return;
                }
                this.clipper.clipEndWithSlot(this.slot);
                if (this.debugRenderer) {
                    let mesh = this.$renderNode as egret.sys.MeshNode;
                    if (!this.boneColor) {
                        let boneRGBA = this.slot.bone.data.color;
                        this.boneColor = (boneRGBA.r * 255 << 16) + (boneRGBA.g * 255 << 8) + (boneRGBA.b * 255 | 0);
                    }
                    this.debugRenderer.graphics.lineStyle(1, this.boneColor || 0x0000ff);
                    let numTriangles = mesh.indices.length / 3;
                    for (let i = 0; i < numTriangles; i++) {
                        this.debugRenderer.graphics.moveTo(mesh.vertices[mesh.indices[i * 3] * 2], mesh.vertices[mesh.indices[i * 3] * 2 + 1]);
                        this.debugRenderer.graphics.lineTo(mesh.vertices[mesh.indices[i * 3 + 1] * 2], mesh.vertices[mesh.indices[i * 3 + 1] * 2 + 1]);
                        this.debugRenderer.graphics.lineTo(mesh.vertices[mesh.indices[i * 3 + 2] * 2], mesh.vertices[mesh.indices[i * 3 + 2] * 2 + 1]);
                        this.debugRenderer.graphics.lineTo(mesh.vertices[mesh.indices[i * 3] * 2], mesh.vertices[mesh.indices[i * 3] * 2 + 1]);
                    }
                    this.debugRenderer.graphics.lineStyle(1, 0xffffff);
                    let numVertices = mesh.vertices.length * 0.5;
                    for (let i = 0; i < numVertices; i++) {
                        this.debugRenderer.graphics.drawCircle(mesh.vertices[i * 2], mesh.vertices[i * 2 + 1], 1);
                    }
                }
            } else {
                this.clipper.clipEndWithSlot(this.slot);
                this.visible = false;
            }
        }

        private updateColor(color: Color) {
            const premultipliedAlpha = this.premultipliedAlpha;
            const skelColor = this.slot.bone.skeleton.color;
            const slotColor = this.slot.color;
            this.finalColor.r = skelColor.r * slotColor.r * color.r;
            this.finalColor.g = skelColor.g * slotColor.g * color.g;
            this.finalColor.b = skelColor.b * slotColor.b * color.b;
            this.finalColor.a = skelColor.a * slotColor.a * color.a;
            if (premultipliedAlpha) {
                this.finalColor.r *= this.finalColor.a;
                this.finalColor.g *= this.finalColor.a;
                this.finalColor.b *= this.finalColor.a;
            }
            const darkColor = this.darkColor;
            if (!this.slot.darkColor) {
                darkColor.set(0, 0, 0, 1.0);
            } else {
                if (premultipliedAlpha) {
                    darkColor.r = this.slot.darkColor.r * this.finalColor.a;
                    darkColor.g = this.slot.darkColor.g * this.finalColor.a;
                    darkColor.b = this.slot.darkColor.b * this.finalColor.a;
                } else {
                    darkColor.setFromColor(this.slot.darkColor);
                }
                darkColor.a = premultipliedAlpha ? 1.0 : 0.0;
            }
            this['tint'] = (this.finalColor.r * 255 << 16) + (this.finalColor.g * 255 << 8) + (this.finalColor.b * 255 | 0);
            this.alpha = this.finalColor.a;
        }

        private updateRegionAttachment(attachment: RegionAttachment) {
            const region = attachment.region as TextureAtlasRegion;
            const texture = region.page.texture as EgretTexture;
            const meshNode = this.$renderNode as egret.sys.MeshNode;
            const numFloats = this.vertexSize << 2;

            meshNode.uvs = <any>new Float32Array(attachment.uvs);
            meshNode.indices = QuadIndices;
            if (meshNode.vertices.length < numFloats) {
                meshNode.vertices = <any>Utils.newFloatArray(numFloats);
            }
            attachment.computeWorldVertices(this.slot.bone, meshNode.vertices, 0, this.vertexSize);
            if (this.clipper.isClipping()) {
                this.clipper.clipTriangles(meshNode.vertices, numFloats, meshNode.indices, meshNode.indices.length, meshNode.uvs, this.finalColor, this.darkColor, false);
                let clippedVertices = new Float32Array(this.clipper.clippedVertices);
                meshNode.indices = this.clipper.clippedTriangles.concat();
                let clippedVerticesNum = clippedVertices.length * 0.125;
                let clippedNumFloats = clippedVerticesNum << 1;
                if (meshNode.vertices.length < clippedNumFloats) {
                    meshNode.vertices = <any>Utils.newFloatArray(clippedNumFloats);
                }
                if (meshNode.uvs.length < clippedNumFloats) {
                    meshNode.uvs = <any>Utils.newFloatArray(clippedNumFloats);
                }
                for (let i = 0; i < clippedVerticesNum; i++) {
                    meshNode.vertices[i * 2] = clippedVertices[i * 8];
                    meshNode.vertices[i * 2 + 1] = clippedVertices[i * 8 + 1];
                    meshNode.uvs[i * 2] = clippedVertices[i * 8 + 6];
                    meshNode.uvs[i * 2 + 1] = clippedVertices[i * 8 + 7];
                }
                let view = (<any>meshNode.vertices).subarray(0, clippedNumFloats);
                meshNode.vertices = view;
            } else {
                let view = (<any>meshNode.vertices).subarray(0, numFloats);
                meshNode.vertices = view;
            }
            this.$updateVertices();
            this.texture = texture.original;
            this.smoothing = texture.smoothing;
        }

        private updateMeshAttachment(attachment: MeshAttachment) {
            const region = attachment.region as TextureAtlasRegion;
            const texture = region.page.texture as EgretTexture;
            const meshNode = this.$renderNode as egret.sys.MeshNode;
            const numFloats = attachment.worldVerticesLength;

            meshNode.uvs = <any>new Float32Array(attachment.uvs);
            meshNode.indices = attachment.triangles;
            if (meshNode.vertices.length < numFloats) {
                meshNode.vertices = <any>Utils.newFloatArray(numFloats);
            }
            attachment.computeWorldVertices(this.slot, 0, numFloats, meshNode.vertices, 0, this.vertexSize);
            if (this.clipper.isClipping()) {
                this.clipper.clipTriangles(meshNode.vertices, numFloats, meshNode.indices, meshNode.indices.length, meshNode.uvs, this.finalColor, this.darkColor, false);
                let clippedVertices = new Float32Array(this.clipper.clippedVertices);
                meshNode.indices = this.clipper.clippedTriangles.concat();
                let clippedVerticesNum = clippedVertices.length * 0.125;
                let clippedNumFloats = clippedVerticesNum << 1;
                if (meshNode.vertices.length < clippedNumFloats) {
                    meshNode.vertices = <any>Utils.newFloatArray(clippedNumFloats);
                }
                if (meshNode.uvs.length < clippedNumFloats) {
                    meshNode.uvs = <any>Utils.newFloatArray(clippedNumFloats);
                }
                for (let i = 0; i < clippedVerticesNum; i++) {
                    meshNode.vertices[i * 2] = clippedVertices[i * 8];
                    meshNode.vertices[i * 2 + 1] = clippedVertices[i * 8 + 1];
                    meshNode.uvs[i * 2] = clippedVertices[i * 8 + 6];
                    meshNode.uvs[i * 2 + 1] = clippedVertices[i * 8 + 7];
                }
                meshNode.vertices = (<any>meshNode.vertices).subarray(0, clippedNumFloats);
            } else {
                meshNode.vertices = (<any>meshNode.vertices).subarray(0, numFloats);
            }
            this.$updateVertices();
            this.texture = texture.original;
            this.smoothing = texture.smoothing;
        }
    }
}