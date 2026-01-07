/// 阅读 api.d.ts 查看文档
///<reference path="api.d.ts"/>

import { UglifyPlugin, IncrementCompilePlugin } from 'built-in';
import { CustomPlugin } from './myplugin';
import * as fs from 'fs';

const config: ResourceManagerConfig = {
    buildConfig: (params) => {
        const { target, command, projectName, version } = params;

        const egretProperties = fs.readFileSync('egretProperties.json', 'utf8');
        const egretPropertiesJson = JSON.parse(egretProperties);
        const appName = egretPropertiesJson.appName;
        params['appName'] = appName;
        var minjsPath: string = "output/" + appName + ".min.js";

        if (command == 'build') {
            const outputDir = '.';
            return {
                outputDir,
                commands: [
                    new IncrementCompilePlugin(),
                    new CustomPlugin(params),
                    new UglifyPlugin([{
                        sources: ["main.js"],
                        target: minjsPath
                    }]),
                ]
            }
        }
        else {
            throw `unknown command : ${params.command}`
        }
    },

    mergeSelector: (path) => {
        if (path.indexOf("assets/bitmap/") >= 0) {
            return "assets/bitmap/sheet.sheet"
        }
        else if (path.indexOf("armature") >= 0 && path.indexOf(".json") >= 0) {
            return "assets/armature/1.zip";
        }
    },

    typeSelector: (path) => {
        const ext = path.substr(path.lastIndexOf(".") + 1);
        const typeMap = {
            "jpg": "image",
            "png": "image",
            "webp": "image",
            "json": "json",
            "fnt": "font",
            "pvr": "pvr",
            "mp3": "sound",
            "zip": "zip",
            "sheet": "sheet",
            "exml": "text"
        }
        let type = typeMap[ext];
        if (type == "json") {
            if (path.indexOf("sheet") >= 0) {
                type = "sheet";
            } else if (path.indexOf("movieclip") >= 0) {
                type = "movieclip";
            };
        }
        return type;
    }
}


export = config;
