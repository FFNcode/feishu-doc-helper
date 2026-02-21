# 飞书文档助手 - Makefile
# 用于安装环境和构建浏览器插件

.PHONY: install build dev clean build-chrome build-edge build-firefox build-brave build-opera help

# 包管理器：优先使用 pnpm，其次 npm
NPM := $(shell command -v pnpm 2>/dev/null || command -v npm 2>/dev/null)

# 默认目标
.DEFAULT_GOAL := help

## help: 显示帮助信息
help:
	@echo "飞书文档助手 - 可用命令："
	@echo ""
	@echo "   make install        - 安装项目依赖"
	@echo "   make build          - 构建所有平台插件 (Chrome/Edge/Firefox/Brave/Opera)"
	@echo "   make build-chrome   - 仅构建 Chrome 插件"
	@echo "   make build-edge     - 仅构建 Edge 插件"
	@echo "   make build-firefox  - 仅构建 Firefox 插件"
	@echo "   make build-brave    - 仅构建 Brave 插件"
	@echo "   make build-opera    - 仅构建 Opera 插件"
	@echo "   make dev            - 启动开发模式 (Chrome)"
	@echo "   make dev-firefox    - 启动开发模式 (Firefox)"
	@echo "   make dev-brave      - 启动开发模式 (Brave)"
	@echo "   make clean          - 清理构建产物"
	@echo ""

## install: 安装项目依赖
install:
	@echo ">>> 安装项目依赖..."
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm install; \
	elif command -v npm >/dev/null 2>&1; then \
		npm install; \
	else \
		echo "错误: 未找到 pnpm 或 npm，请先安装 Node.js"; exit 1; \
	fi
	@echo ">>> 依赖安装完成"

## build: 构建所有平台插件
build: install
	@echo ">>> 构建所有平台插件..."
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm run build; \
	else \
		npm run build; \
	fi
	@echo ">>> 构建完成，产物位于 build/ 目录"

## build-chrome: 仅构建 Chrome 插件
build-chrome: install
	@echo ">>> 构建 Chrome 插件..."
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm run build:chrome; \
	else \
		npm run build:chrome; \
	fi
	@echo ">>> Chrome 插件构建完成"

## build-edge: 仅构建 Edge 插件
build-edge: install
	@echo ">>> 构建 Edge 插件..."
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm run build:edge; \
	else \
		npm run build:edge; \
	fi
	@echo ">>> Edge 插件构建完成"

## build-firefox: 仅构建 Firefox 插件
build-firefox: install
	@echo ">>> 构建 Firefox 插件..."
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm run build:firefox; \
	else \
		npm run build:firefox; \
	fi
	@echo ">>> Firefox 插件构建完成"

## build-brave: 仅构建 Brave 插件
build-brave: install
	@echo ">>> 构建 Brave 插件..."
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm run build:brave; \
	else \
		npm run build:brave; \
	fi
	@echo ">>> Brave 插件构建完成"

## build-opera: 仅构建 Opera 插件
build-opera: install
	@echo ">>> 构建 Opera 插件..."
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm run build:opera; \
	else \
		npm run build:opera; \
	fi
	@echo ">>> Opera 插件构建完成"

## dev: 启动开发模式 (Chrome)
dev: install
	@echo ">>> 启动开发模式..."
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm run dev; \
	else \
		npm run dev; \
	fi

## dev-firefox: 启动开发模式 (Firefox)
dev-firefox: install
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm run dev:firefox; \
	else \
		npm run dev:firefox; \
	fi

## dev-brave: 启动开发模式 (Brave)
dev-brave: install
	@if command -v pnpm >/dev/null 2>&1; then \
		pnpm run dev:brave; \
	else \
		npm run dev:brave; \
	fi

## clean: 清理构建产物
clean:
	@echo ">>> 清理构建产物..."
	@rm -rf build .plasmo out dist
	@echo ">>> 清理完成"
