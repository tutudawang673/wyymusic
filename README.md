# wyymusic是一个基于vue3+ElementPlus的音乐播放器
# 项目的启动方式
npm install //安装项目所需的所有依赖（一次执行即可）
npm run dev //启动项目(开发模式)
# 项目的打包方式
npm run build //打包项上目(会在根目录下生成dist文件夹，dist就是打包后的项目文件夹，可以直接部署)
# ElementPlus
- ElementPlus是一个基于Vue3的组件库，提供了丰富的组件(如按钮、输入框、下拉菜单等)，方便开发
- 使用方式：
  1. 安装ElementPlus组件库（npm install element-plus）
  2. 引入ElementPlus组件库（在main.js中引入）
  3. 直接在.vue文件中使用ElementPlus组件,图标、弹窗等需要在js单独引用（如<el-icon>、<el-input>等



# 项目的结构
- .vscode // VS Code 配置文件夹（与开发无关）
- .node_modules // 项目依赖的所有模块（npm install安装的位置，与开发无关）
- .public // 项目静态资源文件夹（图片、字体等）,不会被打包，复制到dist目录下
- *src // 项目源代码文件夹（包含项目的所有代码，开发几乎全在src目录下）
  - App.vue //项目的根组件（一个.vue文件称为一个组件），其他组件都要依靠App组件来显示
  - main.js //项目的主js文件，负责初始化Vue实例，引入必要的插件/组件、应用插件/组件到Vue实例上
  - assets // 项目的资源文件夹（图片、字体等）,开发中的资源文件都放在这个文件夹下，参与项目打包
  - components // 公共组件/复用组件（被其他组件引用使用的组件，不会当作页面显示）
  - views // 项目视图文件夹（会当作页面显示）
  - .router // 项目的路由配置文件夹（负责配置项目的路由规则,为views组件配置访问路径）
  - .store // 项目的状态管理文件夹（共享数据、操作数据方法，因为组件之间的数据是不互通的）

- .index.html // 项目入口文件（与开发无关）
- .package.json // 项目的配置信息和依赖信息文件（与开发无关）
- .vite.config.js // 项目的vite（项目的运行、打包工具）配置文件（与开发无关）