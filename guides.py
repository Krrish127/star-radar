"""Build static integration guides. Collection never installs dependencies or runs examples."""
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).parent
SETUPS = {
    'Web': ('js', 'Vite 原生 JS 项目，入口放在 src/main.js。页面保留 <div id="app" style="position:relative;height:480px"></div>。在本地运行 npm run dev，检查页面与控制台。'),
    'React': ('jsx', '在已有 Vite React 项目安装依赖，示例替换 src/App.jsx。运行 npm run dev，检查页面与控制台。'),
    'Vue': ('vue', '在 Vue 3 项目按说明注册插件，将示例放入 src/App.vue，运行 npm run dev。'),
    'Node': ('js', '在空测试目录运行 npm init -y，再安装依赖。使用 Node.js 24，将示例保存为 demo.mjs 后运行 node demo.mjs。'),
    'Python': ('python', '在空测试目录创建并激活 Python 3.12 虚拟环境。安装依赖后保存为 demo.py，运行 python demo.py。'),
    'Go': ('go', '新建 Go 项目，先运行 go mod init example.com/demo。安装依赖后保存为 main.go，再运行 go run .。'),
    'Java': ('java', '下方为 Maven 坐标。按项目 JDK 与上游兼容表选版本，将依赖加入 pom.xml。片段放在服务或测试方法中，按需补充导入、配置与异常处理。'),
    '.NET': ('csharp', '在空目录运行 dotnet new console，安装对应包后替换 Program.cs，再运行 dotnet run。'),
    'C': ('c', '准备 C 编译器和开发库。保存为 demo.c，按安装说明链接对应库，再运行 ./demo。'),
    'Shell': ('sh', '在隔离测试环境按上游文档准备依赖。启动常驻服务后，另开终端执行检查。只对自己的测试实例运行，结束后关闭服务。'),
}
PREFIX = {**dict.fromkeys(('Node', 'Web', 'React', 'Vue'), 'npm install '),
          'Python': 'python -m pip install ', 'Go': 'go get ', '.NET': 'dotnet add package '}


def source_entries():
    text = (ROOT / 'guides.txt').read_text(encoding='utf-8')
    for block in re.split(r'^@(?=[\w-]+/)', text, flags=re.M)[1:]:
        header, code = block.strip().split('\n', 1)
        name, env, package, api, expected, note = header.split('|')
        yield name, env, package, api, expected, note, code


def fingerprint(env, package, code):
    return hashlib.sha256('\n'.join((env, package, code)).encode()).hexdigest()


def integration_guides():
    records = json.loads((ROOT / 'guide_checks.json').read_text(encoding='utf-8'))
    result = {}
    for name, env, package, api, expected, note, code in source_entries():
        if name in result:
            raise ValueError('重复指南 ' + name)
        language, setup = SETUPS[env]
        if env == 'C':
            lib = 'open62541' if name.startswith('open62541/') else 'libmodbus'
            setup += ' 编译命令为 cc demo.c -o demo $(pkg-config --cflags --libs ' + lib + ')。'
        check = records.get(name, {})
        if check.get('digest') != fingerprint(env, package, code):
            check = {}
        if env == 'React' and check:
            setup += ' 此示例试跑使用 React 18。'
        install = (package[1:] if package.startswith('!') else PREFIX.get(env, '') + package)
        result[name] = dict(env=env, code=code, language=language, setup=setup, install=install,
                            api=api, expected=expected, note=note, tested=check.get('tested', ''))
    return result
