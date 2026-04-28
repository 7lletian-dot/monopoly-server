import "reflect-metadata";
import AppDataSource from "./src/db/dbConnecter";
import express, { ErrorRequestHandler, RequestHandler } from "express";
import cors from "cors";
import bodyParser from "body-parser";
import routerModel from "./src/routers/model";
import { routerUser } from "./src/routers/user";
import { routerMap } from "./src/routers/map";
import { routerRole } from "./src/routers/role";
import { routerItemType } from "./src/routers/item-type";
import { routerMapItem } from "./src/routers/mapItem";
import { routerStreet } from "./src/routers/street";
import { routerProperty } from "./src/routers/property";
import { routerChanceCard } from "./src/routers/chance-card";
import { routerMusic } from "./src/routers/music";
import { roomRouter } from "./src/routers/room-router";
import { serverLog } from "./src/utils/logger";
import chalk from "chalk";
import { __APIPORT__, __ICE_SERVER_PORT__, __USERSERVERHOST__ } from "./global.config";
import { getPublicKey } from "./src/utils/api/keys";
import { roleValidation } from "./src/utils/role-validation";
import { routerArrivedEvent } from "./src/routers/arrived-event";
import { RoomRouter } from "./src/classes/RoomRouter";
import { PeerServer } from "peer";

// import { roleValidation } from "./src/utils/role-validation";

async function bootstrap() {
	try {
		await AppDataSource.initialize().then(() => {
			serverLog(`${chalk.bold.bgGreen(" 鏁版嵁搴撹繛鎺ユ垚鍔?")}`);
		});

		const publicKey = await getPublicKey();
		serverLog(`${chalk.bold.bgGreen(" 鐢ㄦ埛鏈嶅姟鍣ㄨ繛鎺ユ垚鍔?")}`);

		const app = express();

		app.use(cors());

		app.use("/static", express.static("public"));

		app.get("/health", (req, res) => {
			// 鍦ㄨ繖閲岃繘琛屾湇鍔＄殑鍋ュ悍妫€鏌ワ紝杩斿洖閫傚綋鐨勫搷搴?
			// 涓轰簡閰嶅悎docker-compose鎸夐『搴忓惎鍔?
			res.status(200).send("OK");
		});

		app.use(roleValidation); //韬唤楠岃瘉

		app.use(bodyParser.json());

		app.use("/user", routerUser);
		app.use("/role", routerRole);
		app.use("/model", routerModel);
		app.use("/map", routerMap);
		app.use("/item-type", routerItemType);
		app.use("/arrived-event", routerArrivedEvent);
		app.use("/map-item", routerMapItem);
		app.use("/street", routerStreet);
		app.use("/property", routerProperty);
		app.use("/chance-card", routerChanceCard);
		app.use("/music", routerMusic);
		app.use("/room-router", roomRouter);

		app.use(handleError);

		app.listen(__APIPORT__, () => {
			serverLog(`${chalk.bold.bgGreen(` API鏈嶅姟鍚姩鎴愬姛 ${__APIPORT__}绔彛`)}`);
		});

		const peerServer = PeerServer({ port: __ICE_SERVER_PORT__ }, () => {
			serverLog(`${chalk.bold.bgGreen(` ICE鏈嶅姟鍚姩鎴愬姛 ${__ICE_SERVER_PORT__}绔彛`)}`);
		});
	} catch (e: any) {
		serverLog(`${chalk.bold.bgRed(` 鏈嶅姟鍣ㄥ嚭閿? `)}`, "error");
		console.log(e);
	}
}

bootstrap();

const handleError: ErrorRequestHandler = (err, req, res, next) => {
	console.error(err.stack);
	res.status(500).send(`鏈嶅姟鍣ㄩ敊璇?${err.message}`);
};
