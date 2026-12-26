# 人物网格来源与离线重建

本地构建直接使用 [anatomy.json](../../src/anatomy.json)。两份 HTML 各内嵌一次裁剪后的数据。没有安装或捆绑 MakeHuman、MPFB 的程序、插件或其他素材包。项目中的发式、帽、衣、鞋、场景、纹理及运动代码由本项目在本地制作。

## 资产清单

依据 [MakeHuman 的许可说明](https://static.makehumancommunity.org/about/license.html) 和[维护者对目录的说明](https://github.com/makehumancommunity/mpfb2/issues/191)定位数据。以下均来自 [官方仓库固定版本的 makehuman/data](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data)，提交为 `a8bc2d54ff0ac92e78ff71431b1023eda42bf482`。七项均已查看各自文件中的声明，固定版本内容与本次使用的文件逐字节比对一致。[校验清单](../../tools/hm08.json)列出每个原件的 SHA-256。

| 相对路径 | 许可依据 | 取用内容 |
|---|---|---|
| `3dobjs/base.obj` | 文件头 2020 年 9 月 CC0 | hm08 顶点、body 面索引和定位用坐标 |
| `targets/macrodetails/asian-male-young.target` | 文件头 2020 年 9 月 CC0 | 青年男性形变，头颈、手 |
| `targets/macrodetails/asian-female-young.target` | 文件头 2020 年 9 月 CC0 | 青年女性形变，头颈 |
| `targets/macrodetails/asian-male-old.target` | 文件头 2020 年 9 月 CC0 | 年长男性形变，头颈 |
| `targets/macrodetails/asian-female-old.target` | 文件头 2020 年 9 月 CC0 | 年长女性形变，头颈 |
| `rigs/default.mhskel` | JSON 的 license 为 CC0，2020，版本 110 | 眼、腕、手指骨骼定位 |
| `rigs/default_weights.mhw` | JSON 的 license 为 CC0，2021，版本 110 | 头颈和手指蒙皮影响 |

上述文件署名 Data Collection AB、Joel Palmius、Jonas Hauquier。形变文件另记原作 Manuel Bastioni。见 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。此处仅说明所列数据，MakeHuman 的程序另有软件许可。渲染库 Three.js 的 [MIT 许可](../three-LICENSE.txt)单独保留，其余工具见 [README](../../README.md#资源与许可)。

## 本地重建

如需重新提取，把表中七份已取得的原件按文件名平放在同一目录内。运行下列命令即可，平常构建和游玩均不需要原件。

```sh
python3 tools/extract.py /path/to/local-data
npm test
npm run build
```

[提取脚本](../../tools/extract.py)仅依赖标准库，读入网格，对齐四套眼位，以腕骨与指根建立局部轴系。仅输出头到颈根的 4409 顶点、4382 四边形和一只手的 1709 顶点、1698 四边形。其余身体、定位辅助面和源文件不分发。位置以 0.01 毫米量化，三节颈骨合成权重，掌指保留五指十五段的局部骨权。哈希不符时终止写入。

[人物网格与着色](../../src/anatomy.js)按年龄、性别形变插值，再改变眼距、眉弓明暗、颧颊、鼻背、下颌与面宽。头颈顶点与法线在胸、头局部矩阵之间混合。眼球、眼睑、虹膜视向、肤色及须眉细节随模型变化。手按左右镜像，按指骨权重预制抓柄、托举、接碗、摊掌和放松姿势。动作时由器具的握点和方向反推手腕，再解肘、肩，腕根在顶点着色器中向前臂渐变。手指采用分任务预设，没有逐指碰撞模拟。

[裁片](../../src/figure.js)、[袖面](../../src/tailor.js)与[步态](../../src/people.js)共用角色身形。袖山至内翻腕口用 28 个截面连续放样。上臂、前臂的方向在弯肘区间插值，带入内肘压缩、下垂和褶量。步行时按膝、脚位置调整下摆，后缝两侧使用相同步幅权重。仅模拟可见衣物，未使用全身布料求解器。

[分级](../../src/detail.js)在约 2.4 米内细分头颈和手，共用相邻面的边中点。退至 2.67 米外恢复原网，6.4–7.1 米和 15.8–17 米两段用不同密度的顶点聚类并缓存。约 9 米后袖面减少采样，远处简化衣身、鞋、绑腿和发饰。近身逐帧更新，5.4 米外隔帧，17 米外按角色错开每五帧更新姿态，抛彩者保持逐帧。寻路与避让仍逐帧计算。漫游按朝向裁掉后方并在 61 米外停止显示人物。
