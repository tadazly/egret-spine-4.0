namespace spine {

	/** Stores an entry in the skin consisting of the slot index, name, and attachment **/
	export class SkinEntry {
		constructor(public slotIndex: number = 0, public name: string = null, public attachment: Attachment = null) { }
	}

	/** Stores attachments by slot index and attachment name.
	 *
	 * See SkeletonData {@link SkeletonData#defaultSkin}, Skeleton {@link Skeleton#skin}, and
	 * [Runtime skins](http://esotericsoftware.com/spine-runtime-skins) in the Spine Runtimes Guide. */
	export class Skin {
		/** The skin's name, which is unique across all skins in the skeleton. */
		name: string = null;

		attachments = new Array<StringMap<Attachment>>();
		bones = Array<BoneData>();
		constraints = new Array<ConstraintData>();

		constructor(name: string) {
			if (!name) throw new Error("name cannot be null.");
			this.name = name;
		}

		/** Adds an attachment to the skin for the specified slot index and name. */
		setAttachment(slotIndex: number, name: string, attachment: Attachment) {
			if (!attachment) throw new Error("attachment cannot be null.");
			let attachments = this.attachments;
			if (slotIndex >= attachments.length) attachments.length = slotIndex + 1;
			if (!attachments[slotIndex]) attachments[slotIndex] = {};
			attachments[slotIndex][name] = attachment;
		}

		/** Adds all attachments, bones, and constraints from the specified skin to this skin. */
		addSkin(skin: Skin) {
			for (let i = 0; i < skin.bones.length; i++) {
				let bone = skin.bones[i];
				let contained = false;
				for (let ii = 0; ii < this.bones.length; ii++) {
					if (this.bones[ii] == bone) {
						contained = true;
						break;
					}
				}
				if (!contained) this.bones.push(bone);
			}

			for (let i = 0; i < skin.constraints.length; i++) {
				let constraint = skin.constraints[i];
				let contained = false;
				for (let ii = 0; ii < this.constraints.length; ii++) {
					if (this.constraints[ii] == constraint) {
						contained = true;
						break;
					}
				}
				if (!contained) this.constraints.push(constraint);
			}

			let attachments = skin.getAttachments();
			for (let i = 0; i < attachments.length; i++) {
				var attachment = attachments[i];
				this.setAttachment(attachment.slotIndex, attachment.name, attachment.attachment);
			}
		}

		/** Adds all bones and constraints and copies of all attachments from the specified skin to this skin. Mesh attachments are not
		 * copied, instead a new linked mesh is created. The attachment copies can be modified without affecting the originals. */
		copySkin(skin: Skin) {
			for (let i = 0; i < skin.bones.length; i++) {
				let bone = skin.bones[i];
				let contained = false;
				for (let ii = 0; ii < this.bones.length; ii++) {
					if (this.bones[ii] == bone) {
						contained = true;
						break;
					}
				}
				if (!contained) this.bones.push(bone);
			}

			for (let i = 0; i < skin.constraints.length; i++) {
				let constraint = skin.constraints[i];
				let contained = false;
				for (let ii = 0; ii < this.constraints.length; ii++) {
					if (this.constraints[ii] == constraint) {
						contained = true;
						break;
					}
				}
				if (!contained) this.constraints.push(constraint);
			}

			let attachments = skin.getAttachments();
			for (let i = 0; i < attachments.length; i++) {
				var attachment = attachments[i];
				if (!attachment.attachment) continue;
				if (attachment.attachment instanceof MeshAttachment) {
					attachment.attachment = attachment.attachment.newLinkedMesh();
					this.setAttachment(attachment.slotIndex, attachment.name, attachment.attachment);
				} else {
					attachment.attachment = attachment.attachment.copy();
					this.setAttachment(attachment.slotIndex, attachment.name, attachment.attachment);
				}
			}
		}

		/** Returns the attachment for the specified slot index and name, or null. */
		getAttachment(slotIndex: number, name: string): Attachment {
			let dictionary = this.attachments[slotIndex];
			return dictionary ? dictionary[name] : null;
		}

		/** Removes the attachment in the skin for the specified slot index and name, if any. */
		removeAttachment(slotIndex: number, name: string) {
			let dictionary = this.attachments[slotIndex];
			if (dictionary) dictionary[name] = null;
		}

		/** Returns all attachments in this skin. */
		getAttachments(): Array<SkinEntry> {
			let entries = new Array<SkinEntry>();
			for (var i = 0; i < this.attachments.length; i++) {
				let slotAttachments = this.attachments[i];
				if (slotAttachments) {
					for (let name in slotAttachments) {
						let attachment = slotAttachments[name];
						if (attachment) entries.push(new SkinEntry(i, name, attachment));
					}
				}
			}
			return entries;
		}

		/** Returns all attachments in this skin for the specified slot index. */
		getAttachmentsForSlot(slotIndex: number, attachments: Array<SkinEntry>) {
			let slotAttachments = this.attachments[slotIndex];
			if (slotAttachments) {
				for (let name in slotAttachments) {
					let attachment = slotAttachments[name];
					if (attachment) attachments.push(new SkinEntry(slotIndex, name, attachment));
				}
			}
		}

		/** Clears all attachments, bones, and constraints. */
		clear() {
			this.attachments.length = 0;
			this.bones.length = 0;
			this.constraints.length = 0;
		}

		/** Attach each attachment in this skin if the corresponding attachment in the old skin is currently attached. */
		/**
		 * 更新所有皮肤
		 * @param skeleton 
		 * @param oldSkin 
		 * @param clearTypeKey  清理类型 更改某个类型的皮肤时 把旧数据中所有
		 */
		attachAll(skeleton: Skeleton, oldSkin: Skin, clearTypeKey?: string) {
			if (clearTypeKey) {
				// 该方法中对this的操作都是对新皮肤的操作 传入的参数都是旧的 oldSkin =skeleton.skin
				for (let i = 0; i < Math.max(this.attachments.length, skeleton.slots.length); i++) {
					let slot = skeleton.slots[i];
					let name = slot.data.attachmentName;
					// 旧的有新的没有的加入到新里面并更新存储的数据
					let oldAttachment = oldSkin.getAttachment(i, name);
					if (oldAttachment) {
						// 需要清理的类型不会被传递给新的皮肤
						let allType: string[] = [];
						let replace = true;
						allType.push(clearTypeKey);
						// 肩和手有绑定关系 但是单独
						if (clearTypeKey == "SaierShou") {
							allType.push("SaierJian");
						}
						loopA: for (var k = 0; k < allType.length; k++) {
							if (name.search(allType[k]) > -1) {
								replace = false;
								break loopA;
							}
						}
						if (replace) {
							slot.setAttachment(oldAttachment);
							this.attachments[i] = oldSkin.attachments[i];
						}
					}
				}
			} else {
				for (let i = 0; i < Math.max(this.attachments.length, skeleton.slots.length); i++) {
					let slot = skeleton.slots[i];
					let slotAttachment: Attachment = slot.getAttachment();
					if (slotAttachment && i < oldSkin.attachments.length) {
						let dictionary = oldSkin.attachments[i];
						for (let key in dictionary) {
							let skinAttachment: Attachment = dictionary[key];
							if (slotAttachment == skinAttachment) {
								let attachment = this.getAttachment(i, key);
								if (attachment) slot.setAttachment(attachment);
								break;
							}
						}
					}
				}
			}
		}

		readObj(object: Skin) {
			for (const key in object) {
				if (Object.prototype.hasOwnProperty.call(object, key)) {
					// 这里的object都是 Array 所以可以用 concat  以后有其它的就不能了
					if (typeof (object[key]) == "object")
						this[key] = object[key].concat();
					else {
						this[key] = object[key];
					}
				}
			}
		}
	}
}