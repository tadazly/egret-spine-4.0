namespace spine {
	export class EgretAssetManager extends spine.AssetManagerBase {
		constructor(pathPrefix: string = "") {
			super((texture: egret.Texture) => {
				return new EgretTexture(texture);
			}, pathPrefix);
		}

		loadBinary(path: string,
			success: (path: string, binary: Uint8Array) => void = null,
			error: (path: string, message: string) => void = null) {
			const onLoad = data => {
				if (data instanceof ArrayBuffer) {
					data = new Uint8Array(data);
				}
				this.success(success, path, data);
			}
			try {
				if (RES.hasRes(path)) {
					this.start(path);
					onLoad(RES.getRes(path));
				} else {
					path = this.start(path);
					RES.getResByUrl(path, onLoad);
				}
			} catch (err) {
				this.error(error, path, `Couldn't load binary ${path}`);
			};
		}

		loadText(path: string,
			success: (path: string, text: string) => void = null,
			error: (path: string, message: string) => void = null) {
			const onLoad = data => {
				this.success(success, path, data);
			}
			try {
				if (RES.hasRes(path)) {
					this.start(path);
					onLoad(RES.getRes(path));
				} else {
					path = this.start(path);
					RES.getResByUrl(path, onLoad);
				}
			} catch (err) {
				this.error(error, path, `Couldn't load text ${path}`);
			};
		}

		loadJson(path: string,
			success: (path: string, object: object) => void = null,
			error: (path: string, message: string) => void = null) {
			const onLoad = data => {
				this.success(success, path, data);
			}
			try {
				if (RES.hasRes(path)) {
					this.start(path);
					onLoad(RES.getRes(path));
				} else {
					path = this.start(path);
					RES.getResByUrl(path, onLoad);
				}
			} catch (err) {
				this.error(error, path, `Couldn't load JSON ${path}`);
			};
		}

		loadTexture(path: string,
			success: (path: string, texture: Texture) => void = null,
			error: (path: string, message: string) => void = null) {
			const onLoad = data => {
				let texture = data;
				if (data instanceof egret.BitmapData) {
					texture = new egret.Texture();
					texture.bitmapData = data;
				}
				this.success(success, path, this.textureLoader(texture));
			}
			try {
				if (RES.hasRes(path)) {
					this.start(path);
					onLoad(RES.getRes(path));
				} else {
					path = this.start(path);
					RES.getResByUrl(path, onLoad);
				}
			} catch (err) {
				this.error(error, path, `Couldn't load image: ${path}`);
			};
		}

		loadTextureAtlas(path: string,
			success: (path: string, atlas: TextureAtlas) => void = null,
			error: (path: string, message: string) => void = null
		) {
			let parent = "";
			let isPreload = !!path.match(/_atlas$/i);
			const onLoad = data => {
				try {
					let atlas = new TextureAtlas(data);
					let toLoad = atlas.pages.length, abort = false;
					for (let page of atlas.pages) {
						let pageName = parent + page.name;
						if (isPreload) {
							pageName = pageName.replace(/\./g, '_');
						}
						this.loadTexture(pageName,
							(imagePath: string, texture: Texture) => {
								if (!abort) {
									page.setTexture(texture);
									if (--toLoad == 0) this.success(success, path, atlas);
								}
							}
						);
					}
				} catch (e) {
					this.error(error, path, `Couldn't parse texture atlas ${path}: ${e.message}`);
				}
			}
			try {
				if (RES.hasRes(path)) {
					this.start(path);
					onLoad(RES.getRes(path));
				} else {
					let index = path.lastIndexOf("/");
					parent = index >= 0 ? path.substring(0, index + 1) : "";
					path = this.start(path);
					RES.getResByUrl(path, onLoad);
				}
			} catch (err) {
				this.error(error, path, `Couldn't load texture atlas ${path}`);
			};
		}

		get(path: string) {
			if (path.match(/\.(skel|png|atlas|ktx2)$/i)) {
				path = this.pathPrefix + path;
			}
			return this.assets[path];
		}

		require(path: string) {
			if (path.match(/\.(skel|png|atlas|ktx2)$/i)) {
				path = this.pathPrefix + path;
			}
			let asset = this.assets[path];
			if (asset) return asset;
			let error = this.errors[path];
			throw Error("Asset not found: " + path + (error ? "\n" + error : ""));
		}

		remove(path: string) {
			if (path.match(/\.(skel|png|atlas|ktx2)$/i)) {
				path = this.pathPrefix + path;
			}
			return this.disposeAsset(path);
		}

		removeAll() {
			for (let key in this.assets) {
				this.disposeAsset(key);
			}
			this.assets = {};
		}

		private disposeAsset(key: string) {
			let asset = this.assets[key];
			if ((<any>asset).dispose) (<any>asset).dispose();
			delete this.assets[key];
			if (key.match(/\.(skel|png|atlas|ktx2)$/i)) {
				// 在资源组中的资源，随资源组释放
				const resUrl = key; // 这边替换成资源名
				if (RES.hasRes(resUrl)) {
					RES.destroyRes(resUrl);
				}
			}
			return asset;
		}
	}
}