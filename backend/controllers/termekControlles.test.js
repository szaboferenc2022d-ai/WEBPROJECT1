import { beforeEach, expect, jest, test } from "@jest/globals";

const termekModelMock = {
    getAll: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
};

jest.unstable_mockModule("../models/termekModel.js", () => ({
    default: termekModelMock,
}));

const { default: TermekController } = await import("./termekControlles.js");

const createResponse = () => {
    const res = {
        status: jest.fn(),
        json: jest.fn(),
    };
    res.status.mockReturnValue(res);
    res.json.mockReturnValue(res);
    return res;
};

beforeEach(() => {
    jest.clearAllMocks();
});

test("getAll returns all products", async () => {
    const products = [{ id: 1, nev: "Keyboard" }];
    termekModelMock.getAll.mockResolvedValue(products);
    const res = createResponse();

    await TermekController.getAll({ params: {} }, res);

    expect(termekModelMock.getAll).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith(products);
    expect(res.status).not.toHaveBeenCalled();
});

test("getAll termekModel error", async () => {
    termekModelMock.getAll.mockRejectedValue(new Error("Database error"));
    const res = createResponse();

    await TermekController.getAll({ params: {} }, res);

    expect(termekModelMock.getAll).toHaveBeenCalledTimes(1);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: "Hiba történt a termékek lekérése során." });
});

test("getByID returns product by ID", async () => {
    const product = { id: 1, nev: "Keyboard" };
    termekModelMock.getById.mockResolvedValue(product);
    const res = createResponse();

    await TermekController.getById({ params: { id: product.id } }, res);

    expect(termekModelMock.getById).toHaveBeenCalledWith(product.id);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(product);
});