"use client";

import { useId, useState } from "react";
import {
  CropPreview,
  ImageCropper,
  type CropImage,
  type CropValue,
} from "./component";
import { ShopPhoto, type ShopPhotoId } from "./photos";

type Sample = {
  id: ShopPhotoId;
  name: string;
  image: CropImage;
  /** 사진을 고르면 처음 놓일 자리 */
  start: CropValue;
};

// 사진은 외부 이미지 없이 코드 안의 SVG로 그린다. 모두 가로 4, 세로 3이다.
function sample(
  id: ShopPhotoId,
  name: string,
  alt: string,
  start: CropValue,
): Sample {
  return {
    id,
    name,
    image: { alt, aspect: 4 / 3, render: () => <ShopPhoto id={id} /> },
    start,
  };
}

const samples: readonly Sample[] = [
  sample(
    "owner",
    "사장님",
    "인쇄기와 종이 선반 앞에서 앞치마를 두르고 웃는 인쇄소 사장님",
    { x: 62, y: 48, zoom: 1.5 },
  ),
  sample(
    "storefront",
    "가게 앞",
    "빨간 줄무늬 차양과 남색 간판이 걸린 골목 인쇄소 가게 앞",
    { x: 50, y: 50, zoom: 1 },
  ),
  sample(
    "cat",
    "가게 고양이",
    "창으로 든 햇빛 아래 종이 더미 위에서 졸고 있는 주황색 고양이",
    { x: 66, y: 50, zoom: 1.6 },
  ),
];

// 명함 사진 칸과 원형 프로필이 모두 정사각형이라 틀도 1:1로 자른다.
const frameAspect = 1;

export default function ImageCropperDemo() {
  const id = useId();
  const [photo, setPhoto] = useState(samples[0]);
  const [crop, setCrop] = useState<CropValue>(samples[0].start);

  function choose(next: Sample) {
    setPhoto(next);
    setCrop(next.start);
  }

  return (
    <section className="demo-surface crop-scene">
      <div className="crop-card">
        <p className="crop-eyebrow">골목 인쇄소</p>
        <h2>명함 사진 맞추기</h2>
        <p className="crop-lead">
          틀 안에 보여 줄 부분이 오도록 사진을 끌고 확대해 보세요. 원형 프로필과
          명함에 같은 값으로 바로 보여요.
        </p>
        <div className="crop-layout">
          <ImageCropper
            label="명함 사진"
            image={photo.image}
            aspect={frameAspect}
            value={crop}
            onChange={setCrop}
            minZoom={1}
            maxZoom={3}
            resetValue={photo.start}
            round
            hint="사진을 끌거나 방향키로 옮겨요."
          />
          <div className="crop-side">
            <fieldset className="crop-photos">
              <legend>샘플 사진</legend>
              <div className="crop-photo-list">
                {samples.map((item) => (
                  <label key={item.id} className="crop-photo-option">
                    <input
                      type="radio"
                      name={`${id}-photo`}
                      value={item.id}
                      checked={item.id === photo.id}
                      onChange={() => choose(item)}
                    />
                    <span className="crop-photo-thumb" aria-hidden="true">
                      <ShopPhoto id={item.id} />
                    </span>
                    <span className="crop-photo-name">{item.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <section className="crop-previews" aria-labelledby={`${id}-view`}>
              <h3 id={`${id}-view`}>미리보기</h3>
              <div className="crop-preview-row">
                <figure className="crop-avatar">
                  <CropPreview
                    image={photo.image}
                    aspect={frameAspect}
                    value={crop}
                    className="crop-avatar-photo"
                  />
                  <figcaption>원형 프로필</figcaption>
                </figure>
                <figure className="crop-namecard">
                  <div className="crop-card-face">
                    <CropPreview
                      image={photo.image}
                      aspect={frameAspect}
                      value={crop}
                      className="crop-card-photo"
                    />
                    <div className="crop-card-text" aria-hidden="true">
                      <b>골목 인쇄소</b>
                      <span>대표 한지우</span>
                      <small>인쇄 골목 12-3</small>
                    </div>
                  </div>
                  <figcaption>명함 앞면</figcaption>
                </figure>
              </div>
            </section>
          </div>
        </div>
        <small className="crop-note">
          예제라서 사진 파일을 만들거나 올리지 않아요. 미리보기는 같은 값으로
          다시 그린 화면이에요.
        </small>
      </div>
    </section>
  );
}
