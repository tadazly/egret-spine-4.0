namespace spine {
    export class EgretTexture extends Texture {
        public smoothing: boolean = false;
        private _premultipliedAlpha: boolean = false;
        
        public set premultipliedAlpha(value: boolean) {
            if (this._premultipliedAlpha === value)
                return;
            this._premultipliedAlpha = value;
            if (this._image) {
                this._image['premultipliedAlpha'] = true;
            }
        }
        public get premultipliedAlpha(): boolean {
            return this._premultipliedAlpha
        }

        public constructor(readonly original: egret.Texture) {
            super(original.bitmapData.source);
        }

        public getImage(): HTMLImageElement | ImageBitmap {
            return <any>this.original.bitmapData;
        }

        setFilters (minFilter: TextureFilter, magFilter: TextureFilter) {
            if (this._image) {
                this._image['TEXTURE_MIN_FILTER'] = minFilter;
                this._image['TEXTURE_MAG_FILTER'] = EgretTexture.validateMagFilter(magFilter);
            }
            const { Nearest, MipMapNearestNearest } = TextureFilter;
            const minSmoothing = minFilter !== Nearest && minFilter !== MipMapNearestNearest;
            const magSmoothing = magFilter !== Nearest && magFilter !== MipMapNearestNearest;

            this.smoothing = minSmoothing || magSmoothing;
        }
    
        static validateMagFilter (magFilter: TextureFilter) {
            switch (magFilter) {
                case TextureFilter.MipMap:
                case TextureFilter.MipMapLinearLinear:
                case TextureFilter.MipMapLinearNearest:
                case TextureFilter.MipMapNearestLinear:
                case TextureFilter.MipMapNearestNearest:
                    return TextureFilter.Linear;
                default:
                    return magFilter;
            }
        }
    
        setWraps (uWrap: TextureWrap, vWrap: TextureWrap) {
            if (this._image) {
                this._image['TEXTURE_WRAP_S'] = uWrap;
                this._image['TEXTURE_WRAP_T'] = vWrap;
            }
        }
    
        dispose () {
            this.original.dispose();
            this._image = null;
        }
    }
}